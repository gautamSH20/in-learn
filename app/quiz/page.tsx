import { QuizView } from "@/components/QuizView";

export const metadata = { title: "Level quiz | IN-LEARN" };

export default function QuizPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-5 py-10">
      <div className="q-rise" style={{ "--d": "0.7s" } as React.CSSProperties}>
        <p className="eyebrow">Step two</p>
        <h1 className="display mt-2 text-4xl">Quick level check</h1>
      </div>
      <QuizView />
    </div>
  );
}
