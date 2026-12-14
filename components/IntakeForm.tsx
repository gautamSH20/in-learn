"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { doorScene } from "@/lib/door";
import { clearChecks, clearCourse, clearRequest, saveIntake, saveQuiz } from "@/lib/storage";

const field = "field";

export function IntakeForm() {
  const router = useRouter();
  const [topic, setTopic] = useState("");
  const [goal, setGoal] = useState("");
  const [hoursPerWeek, setHoursPerWeek] = useState(5);
  const [weeks, setWeeks] = useState(4);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // A ref flips synchronously, so a fast double-click can never send two requests.
  const inFlight = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const unmounted = useRef(false);
  useEffect(() => {
    unmounted.current = false;
    return () => {
      unmounted.current = true;
      abortRef.current?.abort();
    };
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (inFlight.current) return;
    inFlight.current = true;
    const controller = new AbortController();
    abortRef.current = controller;
    const timeout = setTimeout(() => controller.abort(), 60_000);
    setError(null);
    setLoading(true);
    const intake = { topic, goal, hoursPerWeek, weeks };
    // The door opens while the questions are being written.
    const door = doorScene.get();
    const opening = door?.open();
    router.prefetch("/quiz");
    let entered = false;
    try {
      const res = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(intake),
        signal: controller.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        door?.close();
        return;
      }
      if (data.refused) {
        setError(data.message);
        door?.close();
        return;
      }
      // A new learner journey replaces any course kept in this browser.
      clearCourse();
      clearChecks();
      clearRequest();
      saveIntake(intake);
      saveQuiz(data.questions);
      // Go through the door; the quiz page fades the light out and brings the questions in slowly.
      if (door) {
        await opening;
        await door.enter();
        entered = true;
        document.documentElement.setAttribute("data-door", "in");
      }
      router.push("/quiz");
    } catch {
      if (!entered) door?.close();
      // Leaving the page aborts silently; a timeout or network failure shows the error.
      if (!unmounted.current) {
        setError("Could not reach the server. Check your connection and try again.");
      }
    } finally {
      clearTimeout(timeout);
      inFlight.current = false;
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <label className="block space-y-1">
        <span className="eyebrow">What do you want to learn?</span>
        <input
          className={field}
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="e.g. LLM agents, microeconomics, cell biology"
          required
          minLength={2}
          maxLength={120}
        />
      </label>

      <label className="block space-y-1">
        <span className="eyebrow">What do you want to be able to do or build?</span>
        <textarea data-lenis-prevent
          className={field}
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          placeholder="e.g. build a support chatbot, or explain inflation in an essay"
          required
          minLength={2}
          maxLength={300}
          rows={3}
        />
      </label>

      <div className="grid grid-cols-2 gap-4">
        <label className="block space-y-1">
          <span className="eyebrow">Hours per week</span>
          <input
            className={field}
            type="number"
            min={1}
            max={60}
            value={hoursPerWeek}
            onChange={(e) => setHoursPerWeek(Number(e.target.value))}
            required
          />
        </label>
        <label className="block space-y-1">
          <span className="eyebrow">For how many weeks</span>
          <input
            className={field}
            type="number"
            min={1}
            max={52}
            step={1}
            value={weeks}
            onChange={(e) => setWeeks(Number(e.target.value))}
            required
          />
        </label>
      </div>

      {error && (
        <p role="alert" className="notice-error text-sm">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="btn"
      >
        {loading ? "Preparing your quiz..." : "Continue to the level quiz"}
      </button>
    </form>
  );
}
