"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { placeLearner } from "@/lib/placement";
import { PART_DEFS } from "@/lib/schema";
import type { Intake, Level, QuizQuestion } from "@/lib/schema";
import { clearCourse, loadIntake, loadQuiz, saveRequest } from "@/lib/storage";

const LEVEL_TEXT: Record<Level, string> = {
  0: "Zero to One: you will start from the basics",
  1: "One to Ten: you know the basics and will start with real projects",
  10: "Ten to Hundred: you will go straight to advanced material",
};

export function QuizView() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [intake, setIntake] = useState<Intake | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<number[]>([]);
  const [current, setCurrent] = useState(0);
  const [level, setLevel] = useState<Level | null>(null);
  const [shownScore, setShownScore] = useState(0);
  const submitted = useRef(false);

  useEffect(() => {
    const i = loadIntake();
    const q = loadQuiz();
    // Loading browser-only saved state after mount is intentional here.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIntake(i);
    setQuestions(q ?? []);
    setAnswers(new Array(q?.length ?? 0).fill(-1));
    setReady(true);
  }, []);

  const score = questions.filter((q, i) => answers[i] === q.correctIndex).length;

  // Count the score up once the result appears (skipped for reduced motion).
  useEffect(() => {
    if (level === null) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShownScore(0);
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || score === 0) {
      setShownScore(score);
      return;
    }
    let n = 0;
    const id = setInterval(() => {
      n += 1;
      setShownScore(n);
      if (n >= score) clearInterval(id);
    }, 140);
    return () => clearInterval(id);
  }, [level, score]);

  if (!ready) return null;
  if (!intake || questions.length === 0) {
    return (
      <p>
        Nothing to show yet.{" "}
        <Link href="/" className="underline">
          Start from the beginning
        </Link>
        .
      </p>
    );
  }

  const total = questions.length;
  const allAnswered = answers.every((a) => a >= 0);
  const answeredCount = answers.filter((a) => a >= 0).length;
  const checked = level !== null;

  function generate() {
    if (!intake || level === null || submitted.current) return;
    submitted.current = true; // a double-click must not queue the course twice
    clearCourse();
    saveRequest({ intake, level });
    router.push("/course");
  }

  function pick(qi: number, oi: number) {
    setAnswers((a) => a.map((v, i) => (i === qi ? oi : v)));
  }

  function renderQuestion(q: QuizQuestion, qi: number) {
    const isRight = answers[qi] === q.correctIndex;
    return (
      <fieldset key={qi} className="glass q-rise space-y-2 p-4 [&>legend+label]:clear-both" style={{ "--d": "1.3s" } as React.CSSProperties}>
        <legend className="float-left mb-2 w-full px-0 font-medium">
          {qi + 1}. {q.question}
          {checked && (
            <span className={`ml-2 text-sm ${isRight ? "text-emerald-300" : "text-rose-300"}`}>
              {isRight ? "Correct" : "Not quite"}
            </span>
          )}
        </legend>
        {q.options.map((opt, oi) => {
          const isAnswer = checked && oi === q.correctIndex;
          const isWrongPick = checked && answers[qi] === oi && !isRight;
          return (
            <label
              key={oi}
              style={{ "--d": `${1.7 + oi * 0.22}s` } as React.CSSProperties}
              className={`option q-rise ${checked ? "!cursor-default" : ""} ${
                isAnswer ? "!border-emerald-300/60 !bg-emerald-400/15" : ""
              } ${isWrongPick ? "!border-rose-300/60 !bg-rose-400/15" : ""}`}
            >
              <input
                type="radio"
                name={`q${qi}`}
                checked={answers[qi] === oi}
                disabled={checked}
                onChange={() => pick(qi, oi)}
                className="mt-1 accent-[var(--accent)]"
              />
              <span>
                {opt}
                {isAnswer && <span className="ml-2 text-sm text-emerald-300">Right answer</span>}
                {isWrongPick && <span className="ml-2 text-sm text-rose-300">Your answer</span>}
              </span>
            </label>
          );
        })}
      </fieldset>
    );
  }

  return (
    <div className="space-y-6">
      <p className="muted q-rise" style={{ "--d": "1s" } as React.CSSProperties}>
        Topic: <strong>{intake.topic}</strong>. Answer honestly, it is fine to guess or not know.
      </p>

      {!checked && (
        <div className="space-y-1">
          <div className="flex justify-between text-sm muted">
            <span>
              Question {current + 1} of {total}
            </span>
            <span>{answeredCount} answered</span>
          </div>
          <div
            className="h-2 overflow-hidden rounded-full bg-white/10"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={answeredCount}
            aria-label="Quiz progress"
          >
            <div
              className="h-full rounded-full bg-[var(--accent-soft)] transition-[width] duration-300 ease-out"
              style={{ width: `${(answeredCount / total) * 100}%` }}
            />
          </div>
        </div>
      )}

      {checked && (
        <div role="status" className="glass p-4">
          <p className="display text-3xl">
            {shownScore} of {total} correct
          </p>
          <p className="muted text-sm">
            Review each answer below. Green is the right answer; red is what you picked when it was wrong.
          </p>
        </div>
      )}

      {checked ? (
        questions.map(renderQuestion)
      ) : (
        <div key={current}>{renderQuestion(questions[current], current)}</div>
      )}

      {!checked ? (
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className="btn btn-ghost"
            disabled={current === 0}
            onClick={() => setCurrent((c) => c - 1)}
          >
            Back
          </button>
          {current < total - 1 ? (
            <button
              type="button"
              className="btn"
              disabled={answers[current] < 0}
              onClick={() => setCurrent((c) => c + 1)}
            >
              Next question
            </button>
          ) : (
            <button
              type="button"
              disabled={!allAnswered}
              onClick={() => setLevel(placeLearner(questions, answers))}
              className="btn"
            >
              See my level
            </button>
          )}
        </div>
      ) : (
        <div className="glass space-y-4 p-5">
          <p className="font-medium">{LEVEL_TEXT[level]}</p>
          <label className="block space-y-1">
            <span className="text-sm">Not right? Pick where you want to start:</span>
            <select
              value={level}
              onChange={(e) => setLevel(Number(e.target.value) as Level)}
              className="field"
            >
              {PART_DEFS.map((p) => (
                <option key={p.level} value={p.level}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>
          <div className="flex gap-3">
            <button type="button" onClick={generate} className="btn">
              Build my course
            </button>
            <button
              type="button"
              onClick={() => {
                setLevel(null);
                setCurrent(0);
              }}
              className="btn btn-ghost"
            >
              Change my answers
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
