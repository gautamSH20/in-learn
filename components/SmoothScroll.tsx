"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { gsap } from "gsap";
import { useEffect } from "react";

/**
 * Gentle smooth scrolling for the home page (Lenis). It eases the wheel so the scroll position is continuous,
 * which keeps the scroll-linked boy (ScrollBoy) in step. Driven by gsap's ticker so everything shares one clock.
 * Touch keeps the browser's own scrolling. Paused while the landing intro plays.
 */
export function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.1, anchors: true });
    const raf = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const sync = () => {
      if (document.documentElement.getAttribute("data-intro") === "run") lenis.stop();
      else lenis.start();
    };
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-intro"] });

    return () => {
      mo.disconnect();
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);
  return null;
}
