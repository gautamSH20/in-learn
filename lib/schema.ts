import { z } from "zod";

/** Learner start levels: 0 = zero to one, 1 = one to ten, 10 = ten to hundred. */
export const LevelSchema = z.union([z.literal(0), z.literal(1), z.literal(10)]);
export type Level = z.infer<typeof LevelSchema>;

export const PART_DEFS = [
  { level: 0, label: "Zero to One" },
  { level: 1, label: "One to Ten" },
  { level: 10, label: "Ten to Hundred" },
] as const;

/** A learner placed at `level` gets that part and every part after it. */
export function partsForLevel(level: Level) {
  const start = PART_DEFS.findIndex((p) => p.level === level);
  return PART_DEFS.slice(start);
}

export const IntakeSchema = z.object({
  topic: z.string().trim().min(2).max(120),
  goal: z.string().trim().min(2).max(300),
  hoursPerWeek: z.number().min(1).max(60),
  weeks: z.number().int().min(1).max(52),
});
export type Intake = z.infer<typeof IntakeSchema>;

// ---------- Quiz ----------

export const QuizQuestionSchema = z.object({
  question: z.string().min(3),
  options: z.array(z.string().min(1)).length(4),
  correctIndex: z.number().int().min(0).max(3),
  tier: z.enum(["basic", "intermediate", "advanced"]),
});
export type QuizQuestion = z.infer<typeof QuizQuestionSchema>;

/** Model output for the quiz call. `allowed: false` means the topic was refused. */
export const QuizResponseSchema = z.object({
  allowed: z.boolean(),
  refusalReason: z.string().nullish(),
  questions: z.array(QuizQuestionSchema).max(8).nullish(),
});

// ---------- Search sources ----------

export const SourceSchema = z.object({
  title: z.string(),
  url: z.string().url(),
  snippet: z.string(),
});
export type Source = z.infer<typeof SourceSchema>;

// ---------- Outline (first streamed event) ----------

export const CapstoneSchema = z.object({
  title: z.string().min(2),
  /** Chosen by the AI to fit the subject: project, analysis, experiment, essay, case study... */
  type: z.string().min(2),
  description: z.string().min(10),
  deliverables: z.array(z.string()).min(1).max(8),
  /** How the learner can tell the capstone is finished and correct. */
  checklist: z.array(z.string().min(1)).max(8).nullish(),
  hours: z.number().min(0).max(200),
});
export type Capstone = z.infer<typeof CapstoneSchema>;

export const OutlineModuleSchema = z.object({
  title: z.string().min(2),
  goal: z.string().min(5),
  hours: z.number().min(0).max(100),
});

export const OutlinePartSchema = z.object({
  name: z.string().min(2),
  summary: z.string().min(5),
  modules: z.array(OutlineModuleSchema).min(1).max(6),
  capstone: CapstoneSchema,
});

/** Model output for the outline call. */
export const OutlineResponseSchema = z.object({
  allowed: z.boolean(),
  refusalReason: z.string().nullish(),
  title: z.string().nullish(),
  summary: z.string().nullish(),
  parts: z.array(OutlinePartSchema).nullish(),
});

// ---------- Module detail ----------

/** Model output for a module call. Resources are source indexes, never raw URLs. */
export const SelfCheckSchema = z.object({
  /** Something the learner does or completes to prove they learned the module. */
  task: z.string().min(5),
  /** How they confirm the result is right: expected output, answer or a yes/no test. */
  confirm: z.string().min(5),
});
export type SelfCheck = z.infer<typeof SelfCheckSchema>;

export const ModuleDetailResponseSchema = z.object({
  /** Why this module sits here: what it builds on and what it unlocks next. */
  whyHere: z.string().min(5).nullish(),
  /** Ordered steps for working through the module. */
  steps: z.array(z.string().min(1)).max(8).nullish(),
  selfCheck: SelfCheckSchema.nullish(),
  explanation: z.string().min(50),
  topics: z.array(z.string().min(1)).min(2).max(10),
  exercises: z.array(z.string().min(1)).min(1).max(6),
  resources: z
    .array(z.object({ sourceId: z.number().int(), use: z.string().min(1) }))
    .max(6),
});
export type ModuleDetailResponse = z.infer<typeof ModuleDetailResponseSchema>;

/** Model output for one part: detail for each requested module, in the order asked. */
export const PartDetailResponseSchema = z.object({
  modules: z.array(ModuleDetailResponseSchema).min(1).max(6),
});

// ---------- Final course (web view, localStorage, PDF) ----------

export const ResourceSchema = z.object({
  title: z.string(),
  url: z.string().url(),
  use: z.string(),
});
export type Resource = z.infer<typeof ResourceSchema>;

/** Detail fields are absent while a module is still being generated. */
export const ModuleSchema = z.object({
  title: z.string(),
  goal: z.string(),
  hours: z.number(),
  whyHere: z.string().nullish(),
  steps: z.array(z.string()).nullish(),
  selfCheck: SelfCheckSchema.nullish(),
  explanation: z.string().optional(),
  topics: z.array(z.string()).optional(),
  exercises: z.array(z.string()).optional(),
  resources: z.array(ResourceSchema).optional(),
});
export type Module = z.infer<typeof ModuleSchema>;

export const PartSchema = z.object({
  label: z.string(),
  name: z.string(),
  summary: z.string(),
  modules: z.array(ModuleSchema),
  capstone: CapstoneSchema,
});
export type Part = z.infer<typeof PartSchema>;

export const CourseSchema = z.object({
  title: z.string(),
  summary: z.string(),
  topic: z.string(),
  goal: z.string(),
  startLevel: LevelSchema,
  hoursPerWeek: z.number(),
  weeks: z.number(),
  totalHours: z.number(),
  parts: z.array(PartSchema).min(1).max(3),
});
export type Course = z.infer<typeof CourseSchema>;

export function isModuleComplete(m: Module): boolean {
  return m.explanation !== undefined;
}

// ---------- Streaming protocol (NDJSON, one event per line) ----------

export const OutlineEventSchema = z.object({
  type: z.literal("outline"),
  course: CourseSchema,
  /** Search results per part, sent back by the client on "retry the rest" to save search credits. */
  sources: z.array(z.array(SourceSchema)),
});
export type OutlineEvent = z.infer<typeof OutlineEventSchema>;

export type StreamEvent =
  | OutlineEvent
  | { type: "module"; p: number; m: number; module: Module }
  | { type: "module_error"; p: number; m: number }
  | { type: "refused"; message: string }
  | { type: "error"; message: string }
  | { type: "done"; failed: number };

export const CourseRequestSchema = z.object({
  intake: IntakeSchema,
  level: LevelSchema,
  /** Present when resuming: skip the outline and any module already finished. */
  resume: z
    .object({
      outline: OutlineEventSchema,
    })
    .optional(),
});
export type CourseRequest = z.infer<typeof CourseRequestSchema>;
