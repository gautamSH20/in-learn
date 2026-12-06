import { CourseView } from "@/components/CourseView";

export const metadata = { title: "Your course | IN-LEARN" };

export default function CoursePage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <CourseView />
    </div>
  );
}
