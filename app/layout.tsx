import type { Metadata } from "next";
import { Inter, Oswald } from "next/font/google";
import Link from "next/link";
import { StarParallax } from "@/components/StarParallax";
import "./globals.css";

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
      <body className="flex min-h-full flex-col">
        <StarParallax />
        <div aria-hidden="true" className="intro-night" />
        <header className="intro-hide mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5">
          <Link href="/" className="display text-xl tracking-[0.25em]">
            IN-LEARN
          </Link>
          <nav className="flex items-center gap-6 text-sm">
            <Link href="/#how" className="muted hidden hover:text-white sm:inline">
              How it works
            </Link>
            <Link href="/#start" className="btn btn-ghost">
              Get started
            </Link>
          </nav>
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
