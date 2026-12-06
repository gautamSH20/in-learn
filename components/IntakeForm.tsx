"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { clearCourse, clearRequest, saveIntake, saveQuiz } from "@/lib/storage";

const field = "field";

export function IntakeForm() {
  const router = useRouter();
  const [topic, setTopic] = useState("");
  const [goal, setGoal] = useState("");
  const [hoursPerWeek, setHoursPerWeek] = useState(5);
  const [weeks, setWeeks] = useState(4);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const intake = { topic, goal, hoursPerWeek, weeks };
    try {
      const res = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(intake),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }
      if (data.refused) {
        setError(data.message);
        return;
      }
      // A new learner journey replaces any course kept in this browser.
      clearCourse();
      clearRequest();
      saveIntake(intake);
      saveQuiz(data.questions);
      router.push("/quiz");
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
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
        <textarea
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
