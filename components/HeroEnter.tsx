"use client";

import { gsap } from "gsap";
import { useEffect, useRef } from "react";

/**
 * Plays the hero entrance once on load: children marked data-enter rise in with a short,
 * uneven stagger, and the shooting star streaks across on a slow random repeat.
 * Skipped entirely under prefers-reduced-motion. Cleans up on unmount.
 */
export function HeroEnter({ className, children }: { className?: string; children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(el.querySelectorAll("[data-enter]"), {
        y: 24,
        autoAlpha: 0,
        duration: 0.7,
        ease: "power3.out",
        stagger: { each: 0.09 },
      });
      const star = el.closest("section")?.querySelector(".shooting-star");
      if (star) {
        gsap.fromTo(
          star,
          { x: -260, y: -90, autoAlpha: 0 },
          { x: 260, y: 90, autoAlpha: 1, duration: 1.4, ease: "power2.in", repeat: -1, repeatDelay: 5, repeatRefresh: true },
        );
      }
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}
