"use client";

import { useEffect } from "react";

/**
 * Makes the page-wide star layers drift slightly with the cursor.
 * It only writes two CSS variables (--mx, --my, each from -1 to 1) on <html>; globals.css turns them
 * into a small transform on each star layer. No React state, no layout changes.
 */
export function StarParallax() {
  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reduceMotion) return;

    const root = document.documentElement;
    let targetX = 0;
    let targetY = 0;
    let x = 0;
    let y = 0;
    let raf = 0;

    function tick() {
      // Ease toward the target so the stars glide instead of jumping.
      x += (targetX - x) * 0.06;
      y += (targetY - y) * 0.06;
      root.style.setProperty("--mx", x.toFixed(4));
      root.style.setProperty("--my", y.toFixed(4));
      if (Math.abs(targetX - x) > 0.001 || Math.abs(targetY - y) > 0.001) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    }
    function kick() {
      if (raf === 0) raf = requestAnimationFrame(tick);
    }
    function onMove(e: PointerEvent) {
      if (e.pointerType === "touch") return;
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
      kick();
    }
    function onLeave() {
      targetX = 0;
      targetY = 0;
      kick();
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      if (raf !== 0) cancelAnimationFrame(raf);
      root.style.removeProperty("--mx");
      root.style.removeProperty("--my");
    };
  }, []);

  return null;
}
