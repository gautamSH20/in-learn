import type { NextRequest } from "next/server";
import { buildCourseDocx } from "@/lib/docx/courseDocx";
import { CourseSchema } from "@/lib/schema";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const parsed = CourseSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Invalid course data." }, { status: 400 });
  }

  try {
    const buffer = await buildCourseDocx(parsed.data);
    const name =
      parsed.data.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 60) || "course";
    return new Response(new Uint8Array(buffer), {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="in-learn-${name}.docx"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("Word export failed", err);
    return Response.json({ error: "Could not create the Word file." }, { status: 500 });
  }
}
