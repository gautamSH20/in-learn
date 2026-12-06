import { renderToBuffer } from "@react-pdf/renderer";
import type { NextRequest } from "next/server";
import { CoursePdf } from "@/lib/pdf/CoursePdf";
import { CourseSchema } from "@/lib/schema";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const parsed = CourseSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Invalid course data." }, { status: 400 });
  }

  const document = <CoursePdf course={parsed.data} />;
  try {
    const buffer = await renderToBuffer(document);
    const name =
      parsed.data.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 60) || "course";
    return new Response(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="in-learn-${name}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("PDF render failed", err);
    return Response.json({ error: "Could not create the PDF." }, { status: 500 });
  }
}
