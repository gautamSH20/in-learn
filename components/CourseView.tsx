"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { isModuleComplete } from "@/lib/schema";
import type { Course, Intake, Level, Module, Source, StreamEvent } from "@/lib/schema";
import { clearRequest, loadCourse, loadRequest, saveCourse } from "@/lib/storage";

type Status = "loading" | "running" | "idle" | "refused" | "error" | "empty";

const button = "btn";

export function CourseView() {
  const [status, setStatus] = useState<Status>("loading");
  const [message, setMessage] = useState<string | null>(null);
  const [course, setCourse] = useState<Course | null>(null);
  const [failed, setFailed] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState<"pdf" | "docx" | null>(null);

  const ctx = useRef<{ intake: Intake; level: Level; sources: Source[][] } | null>(null);
  const courseRef = useRef<Course | null>(null);
  const started = useRef(false);

  const applyCourse = useCallback((next: Course) => {
    courseRef.current = next;
    setCourse(next);
  }, []);

  const run = useCallback(
    async (resume: boolean) => {
      const c = ctx.current;
      if (!c) return;
      setStatus("running");
      setMessage(null);
      setFailed(new Set());

      const body = {
        intake: c.intake,
        level: c.level,
        ...(resume && courseRef.current
          ? {
              resume: {
                outline: { type: "outline", course: courseRef.current, sources: c.sources },
              },
            }
          : {}),
      };

      let sawDone = false;
      let refused = false;
      let serverMessage: string | null = null;

      function handle(ev: StreamEvent) {
        switch (ev.type) {
          case "outline":
            clearRequest(); // the course now exists and is saved, so the pending request is done
            if (ctx.current) ctx.current.sources = ev.sources;
            applyCourse(ev.course);
            break;
          case "module": {
            const cur = courseRef.current;
            if (!cur) break;
            applyCourse({
              ...cur,
              parts: cur.parts.map((part, p) =>
                p !== ev.p
                  ? part
                  : { ...part, modules: part.modules.map((m, i) => (i === ev.m ? ev.module : m)) },
              ),
            });
            break;
          }
          case "module_error":
            setFailed((prev) => new Set(prev).add(`${ev.p}-${ev.m}`));
            break;
          case "refused":
            refused = true;
            serverMessage = ev.message;
            break;
          case "error":
            serverMessage = ev.message;
            break;
          case "done":
            sawDone = true;
            break;
        }
      }

      try {
        const res = await fetch("/api/course", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        if (!res.ok || !res.body) {
          const data = await res.json().catch(() => ({}));
          serverMessage = data.error ?? "Could not start building your course.";
        } else {
          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let buf = "";
          for (;;) {
            const { done, value } = await reader.read();
            if (done) break;
            buf += decoder.decode(value, { stream: true });
            let nl: number;
            while ((nl = buf.indexOf("\n")) >= 0) {
              const line = buf.slice(0, nl).trim();
              buf = buf.slice(nl + 1);
              if (line) handle(JSON.parse(line) as StreamEvent);
            }
          }
        }
      } catch {
        serverMessage ??= "The connection dropped.";
      }

      if (refused) {
        setMessage(serverMessage);
        setStatus("refused");
      } else if (courseRef.current) {
        if (!sawDone && !serverMessage) serverMessage = "The connection dropped before the course finished.";
        setMessage(serverMessage);
        setStatus("idle");
      } else {
        setMessage(serverMessage ?? "Something went wrong. Please try again.");
        setStatus("error");
      }
    },
    [applyCourse],
  );

  useEffect(() => {
    if (started.current) return; // React strict mode runs effects twice in development
    started.current = true;

    const saved = loadCourse();
    if (saved) {
      ctx.current = { intake: saved.intake, level: saved.level, sources: saved.sources };
      // Loading browser-only saved state after mount is intentional here.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      applyCourse(saved.course);
      setStatus("idle");
      return;
    }
    const req = loadRequest();
    if (req) {
      ctx.current = { intake: req.intake, level: req.level, sources: [] };
      void run(false);
      return;
    }
    setStatus("empty");
  }, [applyCourse, run]);

  // Keep the latest course in this browser so a refresh does not lose it.
  useEffect(() => {
    if (course && ctx.current) {
      saveCourse({
        intake: ctx.current.intake,
        level: ctx.current.level,
        course,
        sources: ctx.current.sources,
      });
    }
  }, [course]);

  async function download(kind: "pdf" | "docx") {
    // Only download the finished course, never a half-written one.
    if (!course || status === "running" || course.parts.some((p) => p.modules.some((m) => !isModuleComplete(m)))) {
      return;
    }
    setBusy(kind);
    try {
      const res = await fetch(`/api/${kind}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(course),
      });
      if (!res.ok) throw new Error(`${kind} failed`);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `in-learn-course.${kind}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setMessage(`Could not create the ${kind === "pdf" ? "PDF" : "Word file"}. Please try again.`);
    } finally {
      setBusy(null);
    }
  }

  if (status === "loading") return null;

  if (status === "empty") {
    return (
      <p>
        No course yet.{" "}
        <Link href="/" className="underline">
          Start here
        </Link>
        .
      </p>
    );
  }

  if (!course) {
    return (
      <div className="space-y-4">
        {status === "running" ? (
          <div aria-live="polite" className="space-y-1">
            <p>Searching the web and designing your course...</p>
            <p className="muted text-sm">
              This usually takes under a minute. The free AI tier sometimes pauses briefly to stay
              within its limits, so please keep this tab open.
            </p>
          </div>
        ) : (
          <>
            <p role="alert" className="notice-error">
              {message}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className={button} onClick={() => run(false)}>
                Try again
              </button>
              <Link href="/" className="btn btn-ghost">
                Back to the start
              </Link>
            </div>
          </>
        )}
      </div>
    );
  }

  const allModules = course.parts.flatMap((p) => p.modules);
  const doneCount = allModules.filter(isModuleComplete).length;
  const pending = allModules.length - doneCount;
  const running = status === "running";
  const ready = !running && pending === 0 && doneCount > 0;
  const percent = allModules.length > 0 ? Math.round((doneCount / allModules.length) * 100) : 0;

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="eyebrow">Your course</p>
        <h1 className="display text-4xl">{course.title}</h1>
        <p>{course.summary}</p>
        <p className="muted text-sm">
          {course.hoursPerWeek} hours/week for {course.weeks} weeks (about {course.totalHours} hours)
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            className={button}
            onClick={() => download("docx")}
            disabled={busy !== null || !ready}
          >
            {busy === "docx" ? "Creating Word file..." : "Download as Word (editable)"}
          </button>
          <button
            type="button"
            className={`${button} btn-ghost`}
            onClick={() => download("pdf")}
            disabled={busy !== null || !ready}
          >
            {busy === "pdf" ? "Creating PDF..." : "Download as PDF"}
          </button>
          <Link href="/#start" className="btn btn-ghost">
            Start a new course
          </Link>
        </div>
        {ready ? (
          <p className="muted text-sm">
            Your course is complete. It is kept only in this browser, so download a Word or PDF copy to
            keep it.
          </p>
        ) : (
          <p className="muted text-sm">
            {running
              ? "The downloads unlock when the whole course has been written."
              : "The downloads unlock once every module is written. Use Retry the rest below to finish the course."}
          </p>
        )}
      </header>

      {running && (
        <div role="status" aria-live="polite" className="glass space-y-2 p-4">
          <p className="font-medium">Your course is still being written. Please keep this page open.</p>
          <p className="muted text-sm">
            {doneCount} of {allModules.length} modules done. You can start reading the finished ones
            now, but download the PDF or Word file only when the whole course is here.
          </p>
          <div
            className="h-2 overflow-hidden rounded-full bg-white/10"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            aria-label="Course progress"
          >
            <div
              className="h-full rounded-full bg-[var(--accent-soft)] transition-all duration-500"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      )}

      {!running && (pending > 0 || message) && (
        <div role="alert" className="notice-warn space-y-2">
          {message && <p>{message}</p>}
          {pending > 0 && (
            <>
              <p>
                {pending} module{pending === 1 ? "" : "s"} still to write. The finished ones are safe.
              </p>
              <button type="button" className={button} onClick={() => run(true)}>
                Retry the rest
              </button>
            </>
          )}
        </div>
      )}

      {course.parts.map((part, p) => (
        <section key={p} className="space-y-4">
          <div>
            <p className="eyebrow">
              Part {p + 1} - {part.label}
            </p>
            <h2 className="display text-3xl">{part.name}</h2>
            <p>{part.summary}</p>
          </div>

          <div className="glass p-4">
            <h3 className="font-medium">Your path through this part</h3>
            <ol className="mt-1 list-decimal space-y-0.5 pl-5">
              {part.modules.map((m, i) => (
                <li key={i}>
                  {m.title} <span className="muted text-sm">({m.hours} h)</span>
                </li>
              ))}
              <li>
                Capstone: {part.capstone.title}{" "}
                <span className="muted text-sm">({part.capstone.hours} h)</span>
              </li>
            </ol>
            <p className="muted mt-2 text-sm">
              Go in this order. Each module ends with a self-check; finish it before moving on.
            </p>
          </div>

          {part.modules.map((m, i) => (
            <ModuleCard
              key={i}
              index={`${p + 1}.${i + 1}`}
              module={m}
              failed={failed.has(`${p}-${i}`)}
              running={running}
            />
          ))}

          <div className="glass border-2 p-5">
            <p className="eyebrow">
              Capstone ({part.capstone.type})
            </p>
            <h3 className="display text-xl">{part.capstone.title}</h3>
            <p className="mt-1">{part.capstone.description}</p>
            <ul className="mt-2 list-disc pl-5">
              {part.capstone.deliverables.map((d, i) => (
                <li key={i}>{d}</li>
              ))}
            </ul>
            {(part.capstone.checklist?.length ?? 0) > 0 && (
              <div className="mt-3">
                <h4 className="font-medium">How to know it is done and correct</h4>
                <ul className="mt-1 space-y-1">
                  {part.capstone.checklist!.map((c, i) => (
                    <li key={i}>
                      <label className="flex items-start gap-2">
                        <input type="checkbox" className="mt-1" /> <span>{c}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p className="muted mt-2 text-sm">About {part.capstone.hours} hours</p>
          </div>
        </section>
      ))}
    </div>
  );
}

function ModuleCard({
  index,
  module: m,
  failed,
  running,
}: {
  index: string;
  module: Module;
  failed: boolean;
  running: boolean;
}) {
  return (
    <article className="glass space-y-3 p-5">
      <div>
        <h3 className="display text-xl">
          {index} {m.title}
        </h3>
        <p className="muted text-sm">About {m.hours} hours</p>
        <p className="mt-1">
          <strong>Goal:</strong> {m.goal}
        </p>
      </div>

      {isModuleComplete(m) ? (
        <>
          {m.whyHere && (
            <p>
              <strong>Where this fits:</strong> {m.whyHere}
            </p>
          )}
          {m.explanation!.split(/\n+/).map((para, i) => (
            <p key={i}>{para}</p>
          ))}
          {(m.steps?.length ?? 0) > 0 && (
            <div>
              <h4 className="font-medium">How to work through it</h4>
              <ol className="list-decimal space-y-0.5 pl-5">
                {m.steps!.map((s, i) => <li key={i}>{s}</li>)}
              </ol>
            </div>
          )}
          <div>
            <h4 className="font-medium">What to cover</h4>
            <ul className="list-disc pl-5">
              {m.topics?.map((t, i) => <li key={i}>{t}</li>)}
            </ul>
          </div>
          <div>
            <h4 className="font-medium">Practice</h4>
            <ul className="list-disc pl-5">
              {m.exercises?.map((t, i) => <li key={i}>{t}</li>)}
            </ul>
          </div>
          {m.selfCheck && (
            <div className="notice-warn space-y-1">
              <h4 className="font-medium">Self-check: prove you have got it</h4>
              <p>
                <strong>Do this:</strong> {m.selfCheck.task}
              </p>
              <p>
                <strong>Confirm it is right:</strong> {m.selfCheck.confirm}
              </p>
              <p className="muted text-sm">If it does not match, redo the steps above before moving on.</p>
            </div>
          )}
          {(m.resources?.length ?? 0) > 0 && (
            <div>
              <h4 className="font-medium">Resources</h4>
              <ul className="space-y-1 pl-5">
                {m.resources!.map((r, i) => (
                  <li key={i} className="list-disc">
                    <a
                      href={r.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline"
                    >
                      {r.title}
                    </a>
                    <span className="muted"> - {r.use}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      ) : (
        <p className="muted text-sm" aria-live="polite">
          {failed
            ? "This module could not be written. Use Retry the rest above."
            : running
              ? "Writing this module..."
              : "Not written yet."}
        </p>
      )}
    </article>
  );
}
