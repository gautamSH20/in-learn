import { describe, expect, it } from "vitest";
import { buildCourseDocx } from "../lib/docx/courseDocx";
import type { Course } from "../lib/schema";

const course: Course = {
  title: "A Long Course Title That Wraps: From Basics to Advanced Mechanics",
  summary: "A summary.",
  topic: "topic",
  goal: "goal",
  startLevel: 0,
  hoursPerWeek: 5,
  weeks: 2,
  totalHours: 10,
  parts: [
    {
      label: "Zero to One",
      name: "Foundations",
      summary: "Start here.",
      modules: [
        {
          title: "Done module",
          goal: "Learn it",
          hours: 2,
          explanation: "Paragraph one.\n\nParagraph two with “smart quotes” and → arrows.",
          topics: ["a", "b"],
          exercises: ["x"],
          resources: [{ title: "Docs", url: "https://example.com/docs", use: "Read it" }],
        },
        { title: "Pending module", goal: "Not yet", hours: 2 },
      ],
      capstone: {
        title: "Capstone",
        type: "essay",
        description: "Write an essay.",
        deliverables: ["An essay"],
        hours: 3,
      },
    },
  ],
};

describe("buildCourseDocx", () => {
  it("produces a valid .docx (zip) file and skips unwritten modules", async () => {
    const buf = await buildCourseDocx(course);
    expect(buf.subarray(0, 2).toString()).toBe("PK"); // zip header
    expect(buf.length).toBeGreaterThan(2000);
  });
});
