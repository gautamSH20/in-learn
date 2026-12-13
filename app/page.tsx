import Link from "next/link";
import { HeroScene, PlanetScene } from "@/components/HeroScene";
import { HeroEnter } from "@/components/HeroEnter";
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
      {/* Hide the page before first paint so the landing intro starts dark (not for reduced motion). */}
      {/* Set before first paint so the landing intro starts in the dark. */}
      <script
        dangerouslySetInnerHTML={{
          __html: 'document.documentElement.setAttribute("data-intro","run")',
        }}
      />
      {/* Hero: a brick alley. The wall and floor are CSS; the lamp and the boy are the SVG. */}
      <section className="alley relative isolate min-h-[780px] overflow-hidden sm:min-h-[640px]">
        <div aria-hidden="true" className="alley-wall absolute inset-0" />
        <div aria-hidden="true" className="alley-floor absolute inset-x-0 bottom-0" />
        <div aria-hidden="true" className="intro-dark" />
        <HeroScene />
        <HeroEnter className="relative mx-auto flex max-w-6xl flex-col justify-start px-5 pt-10 sm:pt-16">
          <p data-enter className="eyebrow">
            Any subject. Any level.
          </p>
          <h1 data-enter className="block3d mt-3 mb-16 text-[3.1rem] sm:text-[5.6rem] lg:text-[6.8rem]">
            Learn beyond
            <br />
            the textbook
          </h1>
          <p data-enter className="wall-copy max-w-md">
            Say what you want to learn and what you want to be able to do. IN-LEARN builds your
            course from current sources on the web.
          </p>
          <div data-enter className="mt-6 flex gap-3">
            <Link href="/#start" className="btn">
              Build my course
            </Link>
            <Link href="/#how" className="btn btn-ghost">
              Learn more
            </Link>
          </div>
        </HeroEnter>
      </section>

      <div className="intro-rest intro-hide">
      {/* Features */}
      <section id="how" className="mx-auto max-w-6xl scroll-mt-8 px-5 py-20">
        <div className="text-center">
          <p className="eyebrow">How IN-LEARN works</p>
          <h2 className="display mt-2 text-3xl sm:text-4xl">Experience the extraordinary</h2>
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
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-10 md:grid-cols-2">
        <div>
          <p className="eyebrow">Radical learning</p>
          <h2 className="display mt-2 text-3xl sm:text-4xl">See more than a syllabus shows</h2>
          <p className="muted mt-4 max-w-md">
            Each part ends with a capstone that fits your subject: a project to build, a case study,
            an experiment, an essay. You finish with something you made, not just something you read.
          </p>
        </div>
        <div className="flex justify-center">
          <PlanetScene />
        </div>
      </section>

      {/* Start */}
      <section id="start" className="mx-auto max-w-2xl scroll-mt-8 px-5 py-20">
        <div className="mb-6 text-center">
          <p className="eyebrow">Step one</p>
          <h2 className="display mt-2 text-3xl sm:text-4xl">Tell us what you want to learn</h2>
        </div>
        <div className="glass p-6 sm:p-8">
          <IntakeForm />
        </div>
      </section>
      </div>
    </>
  );
}
