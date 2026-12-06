import type { NextRequest } from "next/server";
import { AiQuotaError, QUOTA_MESSAGE, generateValidated, getProvider } from "@/lib/ai";
import { QUIZ_SYSTEM, quizPrompt } from "@/lib/prompts";
import { checkLimit, countUse, getIp } from "@/lib/ratelimit";
import { IntakeSchema, QuizResponseSchema } from "@/lib/schema";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const body = IntakeSchema.safeParse(await req.json().catch(() => null));
  if (!body.success) {
    return Response.json({ error: "Please fill in every field." }, { status: 400 });
  }

  const ip = getIp(req);
  const limit = await checkLimit("quiz", ip);
  if (!limit.ok) return Response.json({ error: limit.message }, { status: 429 });

  try {
    const result = await generateValidated(getProvider(), {
      tier: "fast",
      system: QUIZ_SYSTEM,
      prompt: quizPrompt(body.data),
      schema: QuizResponseSchema,
      check: (v) => {
        if (v.allowed && (v.questions?.length ?? 0) < 3) {
          throw new Error("Quiz had too few questions");
        }
      },
    });

    if (!result.allowed) {
      return Response.json(
        {
          refused: true,
          message: result.refusalReason || "Sorry, IN-LEARN can't build a course on that topic.",
        },
        { status: 200 },
      );
    }

    await countUse("quiz", ip);
    return Response.json({ questions: result.questions });
  } catch (err) {
    if (err instanceof AiQuotaError) {
      return Response.json({ error: QUOTA_MESSAGE }, { status: 429 });
    }
    console.error("Quiz generation failed", err);
    return Response.json(
      { error: "Could not generate the quiz right now. Please try again in a moment." },
      { status: 502 },
    );
  }
}
