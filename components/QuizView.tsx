"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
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
  const [level, setLevel] = useState<Level | null>(null);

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

  const allAnswered = answers.every((a) => a >= 0);

  function generate() {
    if (!intake || level === null) return;
    clearCourse();
    saveRequest({ intake, level });
    router.push("/course");
  }

  return (
    <div className="space-y-6">
      <p className="muted">
        Topic: <strong>{intake.topic}</strong>. Answer honestly, it is fine to guess or not know.
      </p>

      {questions.map((q, qi) => (
        <fieldset key={qi} className="glass space-y-2 p-4">
          <legend className="px-1 font-medium">
            {qi + 1}. {q.question}
          </legend>
          {q.options.map((opt, oi) => (
            <label key={oi} className="flex cursor-pointer items-start gap-2">
              <input
                type="radio"
                name={`q${qi}`}
                checked={answers[qi] === oi}
                disabled={level !== null}
                onChange={() => setAnswers((a) => a.map((v, i) => (i === qi ? oi : v)))}
                className="mt-1"
              />
              <span>{opt}</span>
            </label>
          ))}
        </fieldset>
      ))}

      {level === null ? (
        <button
          type="button"
          disabled={!allAnswered}
          onClick={() => setLevel(placeLearner(questions, answers))}
          className="btn"
        >
          See my level
        </button>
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
            <button
              type="button"
              onClick={generate}
              className="btn"
            >
              Build my course
            </button>
            <button type="button" onClick={() => setLevel(null)} className="btn btn-ghost">
              Change my answers
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
