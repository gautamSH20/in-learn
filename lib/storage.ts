import { z } from "zod";
import {
  CourseSchema,
  IntakeSchema,
  LevelSchema,
  QuizQuestionSchema,
  SourceSchema,
} from "./schema";
import type { Course, Intake, Level, QuizQuestion, Source } from "./schema";

// Everything lives in this browser's localStorage only. Nothing is saved on a server.
const KEYS = {
  intake: "inlearn:intake",
  quiz: "inlearn:quiz",
  request: "inlearn:request",
  course: "inlearn:course",
  checks: "inlearn:checks",
} as const;

function read<T>(key: string, schema: z.ZodType<T>): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = schema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage may be full or blocked; the app still works for this session
  }
}

function remove(key: string) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

export const loadIntake = () => read(KEYS.intake, IntakeSchema);
export const saveIntake = (v: Intake) => write(KEYS.intake, v);

export const loadQuiz = () => read(KEYS.quiz, z.array(QuizQuestionSchema));
export const saveQuiz = (v: QuizQuestion[]) => write(KEYS.quiz, v);

const RequestSchema = z.object({ intake: IntakeSchema, level: LevelSchema });
export const loadRequest = () => read(KEYS.request, RequestSchema);
export const saveRequest = (v: { intake: Intake; level: Level }) => write(KEYS.request, v);
export const clearRequest = () => remove(KEYS.request);

const SavedCourseSchema = z.object({
  intake: IntakeSchema,
  level: LevelSchema,
  course: CourseSchema,
  sources: z.array(z.array(SourceSchema)),
});
export type SavedCourse = {
  intake: Intake;
  level: Level;
  course: Course;
  sources: Source[][];
};
export const loadCourse = (): SavedCourse | null => read(KEYS.course, SavedCourseSchema);
export const saveCourse = (v: SavedCourse) => write(KEYS.course, v);
export const clearCourse = () => remove(KEYS.course);

// Which capstone checklist boxes the learner has ticked, keyed "part-item".
const ChecksSchema = z.record(z.string(), z.boolean());
export const loadChecks = () => read(KEYS.checks, ChecksSchema) ?? {};
export const saveChecks = (v: Record<string, boolean>) => write(KEYS.checks, v);
export const clearChecks = () => remove(KEYS.checks);
