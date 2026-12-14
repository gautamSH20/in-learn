import type { Metadata } from "next";
import { Inter, Oswald } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { DoorTransition } from "@/components/DoorTransition";

const body = Inter({
  variable: "--font-body",
  subsets: ["latin"],
});

const display = Oswald({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
});

export const metadata: Metadata = {
  title: "IN-LEARN",
  description:
    "Tell IN-LEARN what you want to learn and get a course built from current web sources, from zero to expert.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${body.variable} ${display.variable} h-full antialiased`}>
      <head>
        {/* Home page only: hide the page before first paint so the landing intro starts in the dark. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              'if(location.pathname==="/")document.documentElement.setAttribute("data-intro","run")',
          }}
        />
      </head>
      <body className="flex min-h-full flex-col">
        <div aria-hidden="true" className="intro-night" />
        <DoorTransition />
        {/* Sits over the hero on the home page (the hero slides up under it), so there is no flat band. */}
        <header className="intro-hide relative z-20 before:absolute before:inset-0 before:-z-10 before:bg-gradient-to-b before:from-black/60 before:to-transparent before:content-['']">
          <div className="mx-auto flex h-20 w-full max-w-6xl items-center justify-between px-5">
            <Link href="/" className="display inline-flex min-h-11 items-center text-xl tracking-[0.25em]">
              IN-LEARN
            </Link>
            <nav className="flex items-center gap-6 text-sm">
              <Link href="/#how" className="muted hidden min-h-11 items-center hover:text-white sm:inline-flex">
                How it works
              </Link>
              <Link href="/#start" className="btn btn-ghost">
                Get started
              </Link>
            </nav>
          </div>
        </header>
        <div className="flex-1">{children}</div>
        <footer className="intro-hide muted mx-auto w-full max-w-6xl px-5 py-8 text-sm">
          <span className="display tracking-[0.25em] text-white/80">IN-LEARN</span>
          <span className="ml-3">Learn anything, from zero to expert.</span>
        </footer>
      </body>
    </html>
  );
}
