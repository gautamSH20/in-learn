import type { NextRequest } from "next/server";
import { AiQuotaError, QUOTA_MESSAGE, generateValidated, getProvider } from "@/lib/ai";
import type { AiProvider } from "@/lib/ai";
import { COURSE_SYSTEM, outlinePrompt, partModulesPrompt } from "@/lib/prompts";
import { checkLimit, countUse, getIp } from "@/lib/ratelimit";
import {
  CourseRequestSchema,
  OutlineResponseSchema,
  PartDetailResponseSchema,
  isModuleComplete,
  partsForLevel,
} from "@/lib/schema";
import type { Course, Intake, Level, OutlineEvent, Source, StreamEvent } from "@/lib/schema";
import { searchForLevel } from "@/lib/search";
import { resolveResources } from "@/lib/validate";

// Long on purpose: a course is many model calls. If the host cuts it short, the
// client keeps the finished modules and offers "retry the rest".
export const maxDuration = 300;

/** Free-tier models allow only ~5 requests per minute, so keep part calls to two at a time. */
const PART_CONCURRENCY = 2;

async function buildOutline(
  provider: AiProvider,
  intake: Intake,
  level: Level,
): Promise<{ event: OutlineEvent } | { refused: string }> {
  const parts = partsForLevel(level);
  const sourcesByPart = await Promise.all(parts.map((p) => searchForLevel(intake.topic, p.level)));
  if (sourcesByPart.every((s) => s.length === 0)) {
    throw new Error("Web search returned no results");
  }

  const totalHours = Math.round(intake.hoursPerWeek * intake.weeks);
  const outline = await generateValidated(provider, {
    tier: "strong",
    system: COURSE_SYSTEM,
    prompt: outlinePrompt(intake, level, totalHours, sourcesByPart),
    schema: OutlineResponseSchema,
    check: (v) => {
      if (!v.allowed) return;
      if (!v.title || !v.summary || v.parts?.length !== parts.length) {
        throw new Error("Outline did not match the requested number of parts");
      }
    },
  });

  if (!outline.allowed) {
    return {
      refused: outline.refusalReason || "Sorry, IN-LEARN can't build a course on that topic.",
    };
  }

  const course: Course = {
    title: outline.title!,
    summary: outline.summary!,
    topic: intake.topic,
    goal: intake.goal,
    startLevel: level,
    hoursPerWeek: intake.hoursPerWeek,
    weeks: intake.weeks,
    totalHours,
    parts: outline.parts!.map((p, i) => ({
      label: parts[i].label,
      name: p.name,
      summary: p.summary,
      // Tiny pace settings make the model return near-zero hours; keep sensible minimums.
      modules: p.modules.map((m) => ({
        title: m.title,
        goal: m.goal,
        hours: Math.max(0.25, m.hours),
      })),
      capstone: { ...p.capstone, hours: Math.max(0.5, p.capstone.hours) },
    })),
  };
  return { event: { type: "outline", course, sources: sourcesByPart } };
}

/** Runs `worker` over `items` with at most `limit` in flight. */
async function pool<T>(items: T[], limit: number, worker: (item: T) => Promise<void>) {
  let next = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const item = items[next++];
      await worker(item);
    }
  });
  await Promise.all(runners);
}

export async function POST(req: NextRequest) {
  const parsed = CourseRequestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  const { intake, level, resume } = parsed.data;

  const ip = getIp(req);
  const limit = await checkLimit("course", ip);
  if (!limit.ok) return Response.json({ error: limit.message }, { status: 429 });

  let provider: AiProvider;
  try {
    provider = getProvider();
  } catch (err) {
    console.error(err);
    return Response.json({ error: "The server is missing its AI configuration." }, { status: 500 });
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      let closed = false;
      const send = (event: StreamEvent) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
        } catch {
          closed = true; // client went away
        }
      };

      try {
        let outline: OutlineEvent;
        if (resume) {
          outline = resume.outline;
        } else {
          const built = await buildOutline(provider, intake, level);
          if ("refused" in built) {
            send({ type: "refused", message: built.refused });
            return;
          }
          outline = built.event;
        }
        send(outline);

        const course = outline.course;
        const sources: Source[][] = outline.sources;

        // One model call per part (not per module) so a whole course stays within
        // the free tier's requests-per-minute limit.
        const parts: { p: number; pending: number[] }[] = [];
        course.parts.forEach((part, p) => {
          const pending = part.modules.flatMap((mod, m) => (isModuleComplete(mod) ? [] : [m]));
          if (pending.length > 0) parts.push({ p, pending });
        });

        let failed = 0;
        let attempted = 0;
        let quotaHit = false;
        await pool(parts, PART_CONCURRENCY, async ({ p, pending }) => {
          const part = course.parts[p];
          const partSources = sources[p] ?? [];
          attempted += pending.length;
          try {
            const result = await generateValidated(provider, {
              tier: "strong",
              system: COURSE_SYSTEM,
              prompt: partModulesPrompt({
                intake,
                courseTitle: course.title,
                partLabel: part.label,
                partName: part.name,
                modules: pending.map((m) => part.modules[m]),
                allTitles: part.modules.map((x) => x.title),
                sources: partSources,
              }),
              schema: PartDetailResponseSchema,
              check: (v) => {
                if (v.modules.length !== pending.length) {
                  throw new Error("Wrong number of modules returned");
                }
              },
            });
            result.modules.forEach((detail, i) => {
              const m = pending[i];
              send({
                type: "module",
                p,
                m,
                module: {
                  ...part.modules[m],
                  whyHere: detail.whyHere,
                  steps: detail.steps,
                  selfCheck: detail.selfCheck,
                  explanation: detail.explanation,
                  topics: detail.topics,
                  exercises: detail.exercises,
                  resources: resolveResources(detail.resources, partSources),
                },
              });
            });
          } catch (err) {
            if (err instanceof AiQuotaError) quotaHit = true;
            else console.error(`Part ${p} failed`, err);
            failed += pending.length;
            pending.forEach((m) => send({ type: "module_error", p, m }));
          }
        });

        // A fresh run counts against the daily limit once it finishes without
        // total failure. Resumes and fully failed runs are free.
        if (!resume && failed < attempted) await countUse("course", ip);
        if (quotaHit) send({ type: "error", message: QUOTA_MESSAGE });
        send({ type: "done", failed });
      } catch (err) {
        if (err instanceof AiQuotaError) {
          send({ type: "error", message: QUOTA_MESSAGE });
        } else {
          console.error("Course generation failed", err);
          send({
            type: "error",
            message: "Something went wrong while building your course. Please try again.",
          });
        }
      } finally {
        closed = true;
        try {
          controller.close();
        } catch {
          // already closed
        }
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
