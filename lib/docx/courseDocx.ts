import {
  Document,
  ExternalHyperlink,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
} from "docx";
import type { Course } from "@/lib/schema";
import { isModuleComplete } from "@/lib/schema";

const LINK_COLOR = "1A4FD6";

function para(text: string, opts: { bold?: boolean; italics?: boolean; color?: string } = {}) {
  return new Paragraph({
    spacing: { after: 120 },
    children: [new TextRun({ text, bold: opts.bold, italics: opts.italics, color: opts.color })],
  });
}

function heading(text: string, level: (typeof HeadingLevel)[keyof typeof HeadingLevel]) {
  return new Paragraph({ heading: level, spacing: { before: 240, after: 120 }, children: [new TextRun(text)] });
}

function bullets(items: string[]) {
  return items.map(
    (text) => new Paragraph({ bullet: { level: 0 }, spacing: { after: 60 }, children: [new TextRun(text)] }),
  );
}

/** Builds an editable Word document from the course. Word, Google Docs and LibreOffice all open it. */
export async function buildCourseDocx(course: Course): Promise<Buffer> {
  const children: Paragraph[] = [
    new Paragraph({
      children: [new TextRun({ text: "IN-LEARN", color: "666666", size: 18, characterSpacing: 40 })],
    }),
    new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun(course.title)] }),
    para(course.summary),
    para(`Topic: ${course.topic}`, { color: "555555" }),
    para(`Goal: ${course.goal}`, { color: "555555" }),
    para(
      `Pace: ${course.hoursPerWeek} hours/week for ${course.weeks} weeks (about ${course.totalHours} hours)`,
      { color: "555555" },
    ),
  ];

  course.parts.forEach((part, pi) => {
    children.push(heading(`Part ${pi + 1} - ${part.label}: ${part.name}`, HeadingLevel.HEADING_1));
    children.push(para(part.summary));

    part.modules.filter(isModuleComplete).forEach((m, mi) => {
      children.push(heading(`${pi + 1}.${mi + 1} ${m.title}`, HeadingLevel.HEADING_2));
      children.push(para(`About ${m.hours} hours`, { italics: true, color: "666666" }));
      children.push(
        new Paragraph({
          spacing: { after: 120 },
          children: [new TextRun({ text: "Goal: ", bold: true }), new TextRun(m.goal)],
        }),
      );
      if (m.whyHere) {
        children.push(
          new Paragraph({
            spacing: { after: 120 },
            children: [new TextRun({ text: "Where this fits: ", bold: true }), new TextRun(m.whyHere)],
          }),
        );
      }
      for (const block of (m.explanation ?? "").split(/\n+/).filter(Boolean)) children.push(para(block));

      if ((m.steps?.length ?? 0) > 0) {
        children.push(heading("How to work through it", HeadingLevel.HEADING_3));
        children.push(
          ...m.steps!.map(
            (text, i) =>
              new Paragraph({ spacing: { after: 60 }, children: [new TextRun(`${i + 1}. ${text}`)] }),
          ),
        );
      }

      children.push(heading("What to cover", HeadingLevel.HEADING_3));
      children.push(...bullets(m.topics ?? []));
      children.push(heading("Practice", HeadingLevel.HEADING_3));
      children.push(...bullets(m.exercises ?? []));

      if (m.selfCheck) {
        children.push(heading("Self-check", HeadingLevel.HEADING_3));
        children.push(
          new Paragraph({
            spacing: { after: 60 },
            children: [new TextRun({ text: "Do this: ", bold: true }), new TextRun(m.selfCheck.task)],
          }),
          new Paragraph({
            spacing: { after: 120 },
            children: [new TextRun({ text: "Confirm it is right: ", bold: true }), new TextRun(m.selfCheck.confirm)],
          }),
        );
      }

      if ((m.resources?.length ?? 0) > 0) {
        children.push(heading("Resources", HeadingLevel.HEADING_3));
        for (const r of m.resources!) {
          children.push(
            new Paragraph({
              bullet: { level: 0 },
              spacing: { after: 60 },
              children: [
                new ExternalHyperlink({
                  link: r.url,
                  children: [new TextRun({ text: r.title, color: LINK_COLOR, underline: {} })],
                }),
                new TextRun({ text: ` - ${r.use}` }),
              ],
            }),
          );
        }
      }
    });

    const c = part.capstone;
    children.push(heading(`Capstone (${c.type}): ${c.title}`, HeadingLevel.HEADING_2));
    children.push(para(c.description));
    children.push(heading("Deliverables", HeadingLevel.HEADING_3));
    children.push(...bullets(c.deliverables));
    if ((c.checklist?.length ?? 0) > 0) {
      children.push(heading("How to know it is done and correct", HeadingLevel.HEADING_3));
      children.push(...bullets(c.checklist!));
    }
    children.push(para(`About ${c.hours} hours`, { italics: true, color: "666666" }));
  });

  const doc = new Document({
    creator: "IN-LEARN",
    title: course.title,
    description: `IN-LEARN course on ${course.topic}`,
    styles: { default: { document: { run: { font: "Calibri", size: 22 } } } },
    sections: [{ children }],
  });
  return Packer.toBuffer(doc);
}
