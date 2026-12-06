import { Document, Link, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { Course } from "@/lib/schema";
import { isModuleComplete } from "@/lib/schema";

// The built-in PDF fonts only cover basic Latin, so swap common symbols for plain text.
function t(s: string): string {
  return s
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/…/g, "...")
    .replace(/→/g, "->")
    .replace(/[•●]/g, "-")
    .replace(/[^\x00-\xFF]/g, "");
}

// Every text style sets its own unitless lineHeight. react-pdf resolves an inherited lineHeight
// against the Page's font size, which made large headings overlap their own lines.
const styles = StyleSheet.create({
  page: { padding: 48, paddingBottom: 56, fontSize: 10.5, fontFamily: "Helvetica", color: "#1a1a1a" },
  brand: { fontSize: 9, lineHeight: 1.3, color: "#666", marginBottom: 6, letterSpacing: 1 },
  title: { fontSize: 26, lineHeight: 1.2, fontFamily: "Helvetica-Bold", marginBottom: 8 },
  summary: { fontSize: 11.5, lineHeight: 1.45, marginBottom: 10, color: "#333" },
  meta: { fontSize: 10, lineHeight: 1.4, color: "#555", marginBottom: 2 },
  partLabel: { fontSize: 9, lineHeight: 1.3, color: "#666", marginTop: 10, letterSpacing: 1 },
  partTitle: { fontSize: 18, lineHeight: 1.2, fontFamily: "Helvetica-Bold", marginBottom: 4 },
  moduleTitle: { fontSize: 13, lineHeight: 1.25, fontFamily: "Helvetica-Bold", marginTop: 14, marginBottom: 2 },
  moduleMeta: { fontSize: 9, lineHeight: 1.3, color: "#666", marginBottom: 4 },
  h: { fontSize: 10.5, lineHeight: 1.3, fontFamily: "Helvetica-Bold", marginTop: 6, marginBottom: 2 },
  p: { fontSize: 10.5, lineHeight: 1.45, marginBottom: 4 },
  li: { fontSize: 10.5, lineHeight: 1.4, marginLeft: 10, marginBottom: 2 },
  link: { fontSize: 10.5, lineHeight: 1.4, color: "#1a4fd6", textDecoration: "underline" },
  capstone: { marginTop: 14, padding: 10, border: "1pt solid #999", borderRadius: 4 },
  capstoneTitle: { fontSize: 12, lineHeight: 1.25, fontFamily: "Helvetica-Bold", marginBottom: 3 },
  footer: {
    position: "absolute",
    bottom: 24,
    left: 48,
    right: 48,
    fontSize: 8,
    lineHeight: 1.3,
    color: "#888",
    flexDirection: "row",
    justifyContent: "space-between",
  },
});

function Bullets({ items }: { items: string[] }) {
  return (
    <>
      {items.map((x, i) => (
        <Text key={i} style={styles.li}>
          - {t(x)}
        </Text>
      ))}
    </>
  );
}

function Footer({ title }: { title: string }) {
  return (
    <View style={styles.footer} fixed>
      <Text style={{ fontSize: 8, lineHeight: 1.3 }}>IN-LEARN - {title}</Text>
      <Text
        style={{ fontSize: 8, lineHeight: 1.3 }}
        render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`}
      />
    </View>
  );
}

function PartContent({ part, pi }: { part: Course["parts"][number]; pi: number }) {
  return (
    <View>
      <Text style={styles.partLabel}>
        PART {pi + 1} - {part.label.toUpperCase()}
      </Text>
      <Text style={styles.partTitle}>{t(part.name)}</Text>
      <Text style={styles.p}>{t(part.summary)}</Text>

      {part.modules.filter(isModuleComplete).map((m, mi) => (
        <View key={mi}>
          <Text style={styles.moduleTitle}>
            {pi + 1}.{mi + 1} {t(m.title)}
          </Text>
          <Text style={styles.moduleMeta}>About {m.hours} hours</Text>
          <Text style={styles.p}>Goal: {t(m.goal)}</Text>
          {m.whyHere && <Text style={styles.p}>Where this fits: {t(m.whyHere)}</Text>}
          {t(m.explanation ?? "")
            .split(/\n+/)
            .map((para, i) => (
              <Text key={i} style={styles.p}>
                {para}
              </Text>
            ))}
          {(m.steps?.length ?? 0) > 0 && (
            <>
              <Text style={styles.h}>How to work through it</Text>
              {m.steps!.map((s, i) => (
                <Text key={i} style={styles.li}>
                  {i + 1}. {t(s)}
                </Text>
              ))}
            </>
          )}
          <Text style={styles.h}>What to cover</Text>
          <Bullets items={m.topics ?? []} />
          <Text style={styles.h}>Practice</Text>
          <Bullets items={m.exercises ?? []} />
          {m.selfCheck && (
            <>
              <Text style={styles.h}>Self-check</Text>
              <Text style={styles.p}>Do this: {t(m.selfCheck.task)}</Text>
              <Text style={styles.p}>Confirm it is right: {t(m.selfCheck.confirm)}</Text>
            </>
          )}
          {(m.resources?.length ?? 0) > 0 && (
            <>
              <Text style={styles.h}>Resources</Text>
              {m.resources!.map((r, i) => (
                <View key={i} style={{ marginLeft: 10, marginBottom: 3 }}>
                  <Link src={r.url} style={styles.link}>
                    {t(r.title)}
                  </Link>
                  <Text style={styles.p}>{t(r.use)}</Text>
                </View>
              ))}
            </>
          )}
        </View>
      ))}

      <View style={styles.capstone} wrap={false}>
        <Text style={styles.capstoneTitle}>
          Capstone ({t(part.capstone.type)}): {t(part.capstone.title)}
        </Text>
        <Text style={styles.p}>{t(part.capstone.description)}</Text>
        <Text style={styles.h}>Deliverables</Text>
        <Bullets items={part.capstone.deliverables} />
        {(part.capstone.checklist?.length ?? 0) > 0 && (
          <>
            <Text style={styles.h}>How to know it is done and correct</Text>
            <Bullets items={part.capstone.checklist!} />
          </>
        )}
        <Text style={styles.moduleMeta}>About {part.capstone.hours} hours</Text>
      </View>
    </View>
  );
}

// Each part starts on its own Page. A `break` prop on a Text nested inside a wrapping View
// made react-pdf stack everything after it onto one page with overlapping lines.
export function CoursePdf({ course }: { course: Course }) {
  const title = t(course.title);
  return (
    <Document title={title} author="IN-LEARN">
      {course.parts.map((part, pi) => (
        <Page key={pi} size="A4" style={styles.page}>
          {pi === 0 && (
            <>
              <Text style={styles.brand}>IN-LEARN</Text>
              <Text style={styles.title}>{title}</Text>
              <Text style={styles.summary}>{t(course.summary)}</Text>
              <Text style={styles.meta}>Topic: {t(course.topic)}</Text>
              <Text style={styles.meta}>Goal: {t(course.goal)}</Text>
              <Text style={styles.meta}>
                Pace: {course.hoursPerWeek} hours/week for {course.weeks} weeks (about{" "}
                {course.totalHours} hours)
              </Text>
            </>
          )}
          <PartContent part={part} pi={pi} />
          <Footer title={title} />
        </Page>
      ))}
    </Document>
  );
}
