import { describe, expect, it } from "vitest";
import { placeLearner } from "../lib/placement";
import { CourseSchema, ModuleDetailResponseSchema, partsForLevel } from "../lib/schema";
import type { QuizQuestion, Source } from "../lib/schema";
import { resolveResources } from "../lib/validate";

const sources: Source[] = [
  { title: "Docs", url: "https://example.com/docs", snippet: "" },
  { title: "Video", url: "https://example.com/video", snippet: "" },
];

describe("resolveResources", () => {
  it("maps valid source numbers to real URLs", () => {
    const out = resolveResources(
      [
        { sourceId: 1, use: "watch" },
        { sourceId: 0, use: "read" },
      ],
      sources,
    );
    expect(out.map((r) => r.url)).toEqual(["https://example.com/video", "https://example.com/docs"]);
  });

  it("drops invented or out-of-range numbers and duplicates", () => {
    const out = resolveResources(
      [
        { sourceId: 7, use: "made up" },
        { sourceId: -1, use: "made up" },
        { sourceId: 0, use: "a" },
        { sourceId: 0, use: "dup" },
      ],
      sources,
    );
    expect(out).toHaveLength(1);
    expect(out[0].url).toBe("https://example.com/docs");
  });
});

describe("partsForLevel", () => {
  it("gives 3, 2 and 1 parts for levels 0, 1 and 10", () => {
    expect(partsForLevel(0).map((p) => p.label)).toEqual(["Zero to One", "One to Ten", "Ten to Hundred"]);
    expect(partsForLevel(1).map((p) => p.label)).toEqual(["One to Ten", "Ten to Hundred"]);
    expect(partsForLevel(10).map((p) => p.label)).toEqual(["Ten to Hundred"]);
  });
});

describe("placeLearner", () => {
  const q = (tier: QuizQuestion["tier"]): QuizQuestion => ({
    question: "q?",
    options: ["a", "b", "c", "d"],
    correctIndex: 0,
    tier,
  });
  const questions = [
    q("basic"),
    q("basic"),
    q("intermediate"),
    q("intermediate"),
    q("advanced"),
    q("advanced"),
  ];

  it("places a learner who misses basics at 0", () => {
    expect(placeLearner(questions, [1, 1, 0, 0, 0, 0])).toBe(0);
  });
  it("places a learner who knows basics but not intermediate at 1", () => {
    expect(placeLearner(questions, [0, 0, 1, 1, 1, 1])).toBe(1);
  });
  it("places a learner who passes basic and intermediate at 10", () => {
    expect(placeLearner(questions, [0, 0, 0, 0, 1, 1])).toBe(10);
  });
});

describe("schemas", () => {
  it("rejects a module detail with too little content", () => {
    expect(
      ModuleDetailResponseSchema.safeParse({
        explanation: "short",
        topics: ["a", "b"],
        exercises: ["x"],
        resources: [],
      }).success,
    ).toBe(false);
  });

  it("accepts a course whose modules are still pending", () => {
    const result = CourseSchema.safeParse({
      title: "T",
      summary: "S",
      topic: "t",
      goal: "g",
      startLevel: 0,
      hoursPerWeek: 5,
      weeks: 4,
      totalHours: 20,
      parts: [
        {
          label: "Zero to One",
          name: "n",
          summary: "s",
          modules: [{ title: "m", goal: "g", hours: 2 }],
          capstone: {
            title: "Build a thing",
            type: "project",
            description: "a description",
            deliverables: ["d"],
            hours: 3,
          },
        },
      ],
    });
    expect(result.success).toBe(true);
  });
});

import { parseJSON } from "../lib/ai/provider";
import { OutlinePartSchema } from "../lib/schema";

describe("parseJSON", () => {
  it("parses plain JSON and fenced JSON", () => {
    expect(parseJSON('{"a":1}')).toEqual({ a: 1 });
    expect(parseJSON('```json\n{"a":1}\n```')).toEqual({ a: 1 });
  });
  it("tolerates trailing commas and surrounding prose", () => {
    expect(parseJSON('Here you go:\n{"a":[1,2,],"b":{"c":3,},}\nHope that helps')).toEqual({
      a: [1, 2],
      b: { c: 3 },
    });
  });
  it("still throws on genuinely broken JSON", () => {
    expect(() => parseJSON("not json at all")).toThrow();
  });
});

describe("outline hours", () => {
  it("accepts tiny hour values from small pace settings", () => {
    const part = {
      name: "Basics",
      summary: "Start here",
      modules: [
        { title: "One", goal: "Learn one thing", hours: 0.1 },
        { title: "Two", goal: "Learn two things", hours: 0.1 },
      ],
      capstone: {
        title: "Mini task",
        type: "project",
        description: "A very small project",
        deliverables: ["A result"],
        hours: 0.2,
      },
    };
    expect(OutlinePartSchema.safeParse(part).success).toBe(true);
  });
});
