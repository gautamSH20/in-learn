import Link from "next/link";
import { HeroScene, WindowScene } from "@/components/HeroScene";
import { HeroEnter } from "@/components/HeroEnter";
import { DoorScene } from "@/components/DoorScene";
import { SmoothScroll } from "@/components/SmoothScroll";
import { IntakeForm } from "@/components/IntakeForm";

const FEATURES = [
  {
    icon: "0→1",
    title: "Zero to One",
    text: "Start from nothing. Learn the foundations and finish with your first small, working result.",
  },
  {
    icon: "1→10",
    title: "One to Ten",
    text: "Already know the basics? Build real projects with the standard tools and methods.",
  },
  {
    icon: "10→100",
    title: "Ten to Hundred",
    text: "Go deep: advanced topics, trade-offs and real-world practice on the way to mastery.",
  },
  {
    icon: "WEB",
    title: "Built from the live web",
    text: "Every course is researched when you ask, so new technologies are covered while they are still new.",
  },
  {
    icon: "QUIZ",
    title: "Starts where you are",
    text: "A short quiz places you at the right level, and you can always change it yourself.",
  },
  {
    icon: "PDF",
    title: "Yours to keep",
    text: "Read the course on the page, then download it as a PDF with every resource link inside.",
  },
];

export default function Home() {
  return (
    <>
      <SmoothScroll />
      {/* Hide the page before first paint so the landing intro starts dark (not for reduced motion). */}
      {/* Hero: a brick alley. The wall and floor are CSS; the lamp and the boy are the SVG. */}
      <section className="alley relative isolate -mt-20 flex min-h-[max(94svh,680px)] flex-col overflow-hidden bg-[#07060b]">
        <div aria-hidden="true" className="intro-dark z-10" />
        {/* The wall ends just under the buttons; the street starts there and the lamp stands on it. */}
        <div className="alley-wall relative">
          <HeroScene />
        <HeroEnter className="relative z-30 mx-auto flex max-w-6xl flex-col justify-start px-5 pt-24 pb-6 sm:pt-36 sm:pb-10">
          <p data-enter className="eyebrow">
            AI course builder · any subject, any level
          </p>
          <h1 data-enter className="block3d mt-3 mb-12 text-[clamp(2.8rem,7vw,6.8rem)] sm:mb-16">
            Learn beyond
            <br />
            the textbook
          </h1>
          <p data-enter className="wall-copy max-w-[12rem] text-sm min-[360px]:max-w-[14.5rem] sm:max-w-[min(28rem,48vw)] sm:text-base">
            Say what you want to learn and build. A 6-question quiz sets your level, then IN-LEARN
            writes your course from current sources on the web.
          </p>
          <div data-enter className="hero-actions mt-4 flex flex-col items-start gap-2 sm:mt-6 sm:flex-row sm:gap-3">
            <Link href="/#start" className="btn">
              Build my course
            </Link>
            <Link href="/#how" className="btn btn-ghost">
              See how it works
            </Link>
          </div>
        </HeroEnter>
        </div>
        <div aria-hidden="true" className="alley-floor flex-1" />
      </section>

      <div className="intro-rest intro-hide">
      {/* Features */}
      <section id="how" className="mx-auto max-w-6xl scroll-mt-8 px-5 py-20">
        <div className="text-center">
          <p className="eyebrow">How it works</p>
          <h2 className="display mt-2 text-3xl sm:text-4xl">From quiz to finished course</h2>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="glass lift p-5">
              <div className="display mb-3 inline-flex h-11 min-w-11 items-center justify-center rounded-lg border border-[var(--panel-border)] bg-[rgba(20,184,166,0.25)] px-2 text-sm tracking-wider">
                {f.icon}
              </div>
              <h3 className="display text-lg tracking-wider">{f.title}</h3>
              <p className="muted mt-2 text-sm">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* See more */}
      <section id="finish" className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-10 md:grid-cols-2">
        <div>
          <p className="eyebrow">What you finish with</p>
          <h2 className="display mt-2 text-3xl sm:text-4xl">A capstone in every part</h2>
          <p className="muted mt-4 max-w-md">
            Each part ends with a capstone that fits your subject: a project to build, a case study,
            an experiment, an essay. You finish with something you made, not just something you read.
          </p>
        </div>
        <div className="flex justify-center">
          <WindowScene />
        </div>
      </section>

      {/* Start */}
      <section id="start" className="mx-auto max-w-4xl scroll-mt-8 px-5 py-20">
        <div className="mb-6 text-center">
          <p className="eyebrow">Start here</p>
          <h2 className="display mt-2 text-3xl sm:text-4xl">Tell us your subject and goal</h2>
        </div>
        <div className="grid items-end gap-8 md:grid-cols-[auto_minmax(0,1fr)]">
          <DoorScene />
          <div className="glass p-6 sm:p-8">
            <IntakeForm />
          </div>
        </div>
      </section>
      </div>
    </>
  );
}
