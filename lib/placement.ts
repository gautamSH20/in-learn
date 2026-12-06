import type { Level, QuizQuestion } from "./schema";

const PASS = 0.6;

function ratio(questions: QuizQuestion[], answers: number[], tier: QuizQuestion["tier"]) {
  let total = 0;
  let correct = 0;
  questions.forEach((q, i) => {
    if (q.tier !== tier) return;
    total++;
    if (answers[i] === q.correctIndex) correct++;
  });
  return total === 0 ? 0 : correct / total;
}

/**
 * Places the learner: below the pass mark on basic questions means start at 0,
 * then on intermediate means start at 1, otherwise start at 10.
 */
export function placeLearner(questions: QuizQuestion[], answers: number[]): Level {
  if (ratio(questions, answers, "basic") < PASS) return 0;
  if (ratio(questions, answers, "intermediate") < PASS) return 1;
  return 10;
}
