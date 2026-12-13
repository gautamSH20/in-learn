"use client";

import { gsap } from "gsap";
import { useLayoutEffect, useRef } from "react";

// Gives every keyframe a smooth sine ease (GSAP's easeEach is not in core).
const smooth = <T extends object>(frames: T[]) => frames.map((f) => ({ ...f, ease: "sine.inOut" }));

// Full page loads replay the intro; coming back to "/" inside the app does not.
let played = false;

const set = (v: string) => document.documentElement.setAttribute("data-intro", v);

/**
 * The landing intro, set in a dark brick alley.
 *  1. Black. The lamp post sputters, smoothly, and stays dark.
 *  2. A boy walks in from the corner with a lantern. His lantern lights the wall around him.
 *  3. He stops, looks up at the lamp, looks at the post, and kicks it.
 *  4. The lamp flickers, then slowly glows. Its light grows across the wall and lights the 3D block
 *     headline; then the header, the sections below and the footer fade in.
 * globals.css hides the page while html[data-intro="run"]; this ends by setting "done".
 * It deliberately ignores the OS reduced-motion setting (many Windows machines report it on) and offers
 * a Skip button instead.
 */
export function HeroEnter({ className, children }: { className?: string; children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const skip = useRef<(() => void) | null>(null);

  useLayoutEffect(() => {
    const el = root.current;
    const section = el?.closest("section");
    if (!el || !section) return;
    if (played) {
      set("done");
      return;
    }
    set("run");

    const q = <T extends Element = SVGGElement>(sel: string) => section.querySelector<T>(sel)!;
    const dark = q<HTMLElement>(".intro-dark");
    const svg = q<SVGSVGElement>("svg.hero-svg");
    const light = q(".intro-light");
    const lamp = q(".intro-lamp");
    const child = q(".intro-child");
    const head = q(".intro-lamp-head");
    const lantern = q(".c-lantern-lamp");
    const legB = q(".c-leg-b");
    const legF = q(".c-leg-f");
    const armB = q(".c-arm-b");
    const body = q(".c-body");
    const noddle = q(".c-head");
    const sil = section.querySelectorAll(".intro-sil");
    const night = document.querySelector(".intro-night");
    const chrome = [
      document.querySelector("header"),
      document.querySelector("footer"),
      ...document.querySelectorAll(".intro-rest"),
    ];
    const lines = el.querySelectorAll("[data-enter]");

    // Positions of the lamp, in the coordinates of the dark layer and of the text block.
    const place = () => {
      const h = head.getBoundingClientRect();
      const d = dark.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      dark.style.setProperty("--lx", `${h.left + h.width / 2 - d.left}px`);
      dark.style.setProperty("--ly", `${h.top + h.height / 2 - d.top}px`);
      el.style.setProperty("--lx", `${h.left + h.width / 2 - r.left}px`);
      el.style.setProperty("--ly", `${h.top + h.height / 2 - r.top}px`);
    };
    // The lantern's light follows the boy.
    const follow = () => {
      const b = lantern.getBoundingClientRect();
      const d = dark.getBoundingClientRect();
      dark.style.setProperty("--nx", `${b.left + b.width / 2 - d.left}px`);
      dark.style.setProperty("--ny", `${b.top + b.height / 2 - d.top}px`);
    };
    place();

    // Where the right edge of the screen is, in drawing units, so he always starts just off-screen.
    const pt = svg.createSVGPoint();
    pt.x = window.innerWidth;
    pt.y = 0;
    const edge = pt.matrixTransform(svg.getScreenCTM()!.inverse()).x;
    const startX = Math.max(edge, 700) + 70;
    const stopX = 692;

    const ctx = gsap.context(() => {
      const pivot = { transformOrigin: "50% 0%" };
      gsap.set([legB, legF, armB], pivot);
      gsap.set(noddle, { transformOrigin: "50% 100%" });
      gsap.set(child, { x: startX, autoAlpha: 1 });
      gsap.set(light, { opacity: 0 });

      // Walk cycle, driven by distance walked (not by time) so the legs slow down and stop exactly
      // when he does. One full stride every STRIDE drawing units.
      // A whole number of strides, so his legs are together exactly when he arrives.
      const STRIDE = Math.abs(startX - stopX) / Math.max(1, Math.round(Math.abs(startX - stopX) / 46));
      const swing = () => {
        const walked = startX - (gsap.getProperty(child, "x") as number);
        const ph = (walked / STRIDE) * Math.PI * 2;
        const w = Math.sin(ph);
        gsap.set(legB, { rotation: 26 * w });
        gsap.set(legF, { rotation: -26 * w });
        gsap.set(armB, { rotation: -22 * w });
        gsap.set(body, { y: -1.6 * Math.abs(Math.cos(ph)) });
      };

      // L.v: lamp brightness (flickers). L.g: how far its light has spread. N: the lantern.
      const L = { v: 0, g: 0 };
      const N = { base: 0, breath: 1 };
      const apply = () => {
        dark.style.setProperty("--lv", String(L.v));
        dark.style.setProperty("--lr", `${(150 + 1450 * L.g) * (0.35 + 0.65 * L.v)}px`);
        dark.style.setProperty("--nv", String(N.base * N.breath));
        dark.style.setProperty("--nr", `${N.base > 0 ? 230 * (0.55 + 0.45 * N.breath) : 0}px`);
        // the headline gets brighter and its extrusion longer as the light reaches it
        el.style.setProperty("--tb", String(0.3 + 0.7 * L.g));
        el.style.setProperty("--ex", String(0.2 + 0.55 * L.g));
        gsap.set(light, { opacity: L.v });
      };
      apply();
      gsap.ticker.add(follow);
      const breath = gsap.to(N, { breath: 0.8, duration: 0.7, ease: "sine.inOut", yoyo: true, repeat: -1, onUpdate: apply });

      const finish = () => {
        breath.kill();
        gsap.ticker.remove(follow);
        set("done");
        played = true;
      };

      const dist = Math.abs(startX - stopX);
      const tl = gsap.timeline({ onComplete: finish });

      // 1. Black. The lamp sputters, smoothly, and never quite lights.
      tl.to(
        L,
        {
          keyframes: smooth([
            { v: 0.14, duration: 0.55 },
            { v: 0, duration: 0.55 },
            { v: 0.22, duration: 0.65 },
            { v: 0.03, duration: 0.55 },
            { v: 0.12, duration: 0.45 },
            { v: 0, duration: 0.5 },
          ]),
          onUpdate: apply,
        },
        0.3,
      )
        // 2. The boy walks in, lantern first.
        .to(N, { base: 1, duration: 1.1, ease: "sine.inOut", onUpdate: apply }, 1.7)
        .to(child, { x: stopX, duration: Math.max(3.4, dist / 120), ease: "sine.out", onUpdate: swing }, 1.7)
        // settle into a standing pose (a quick weight shift, no extra steps)
        .to([legB, legF, armB], { rotation: 0, duration: 0.3, ease: "power2.out" }, ">")
        .to(body, { y: 0, duration: 0.3, ease: "power2.out" }, "<")
        // 3. He looks up at the lamp, then at the post...
        .to(noddle, { rotation: 18, duration: 0.8, ease: "sine.inOut" }, ">+0.35")
        .to(noddle, { rotation: 0, duration: 0.55, ease: "sine.inOut" }, ">+0.6")
        // ...and kicks it.
        .to(legF, { rotation: -30, duration: 0.32, ease: "power2.out" }, ">+0.4")
        .to(legF, { rotation: 74, duration: 0.13, ease: "power3.in" })
        .addLabel("hit")
        .to(
          lamp,
          {
            keyframes: [
              { rotation: 1.8, duration: 0.07 },
              { rotation: -1.4, duration: 0.09 },
              { rotation: 0.9, duration: 0.09 },
              { rotation: -0.5, duration: 0.1 },
              { rotation: 0, duration: 0.14 },
            ],
            svgOrigin: "650 510",
            ease: "sine.inOut",
          },
          "hit",
        )
        .to(legF, { rotation: 0, duration: 0.55, ease: "power2.out" }, "hit+=0.25")
        // 4. The lamp wakes: a smooth flicker, then it holds. Meanwhile its light creeps outward.
        .to(
          L,
          {
            keyframes: smooth([
              { v: 0.35, duration: 0.3 },
              { v: 0.08, duration: 0.35 },
              { v: 0.55, duration: 0.35 },
              { v: 0.18, duration: 0.4 },
              { v: 0.75, duration: 0.35 },
              { v: 0.4, duration: 0.35 },
              { v: 0.92, duration: 0.4 },
              { v: 0.72, duration: 0.35 },
              { v: 1, duration: 0.6 },
            ]),
            onUpdate: apply,
          },
          "hit+=0.1",
        )
        .to(L, { g: 1, duration: 5.2, ease: "power2.inOut", onUpdate: apply }, "hit+=0.3")
        .to(N, { base: 0, duration: 2.6, ease: "sine.inOut", onUpdate: apply }, "hit+=1.2")
        .to(el, { "--r": "2800px", duration: 4.6, ease: "power2.inOut" }, "hit+=1.2")
        .from(lines, { y: 14, duration: 1.4, stagger: 0.12, ease: "power3.out" }, "hit+=2.2")
        .to(night, { autoAlpha: 0, duration: 3, ease: "sine.inOut" }, "hit+=2")
        .to(sil, { fill: "#03060d", duration: 1.8, ease: "sine.inOut" }, "hit+=2.5")
        .to(chrome, { autoAlpha: 1, duration: 1.6, ease: "sine.out" }, "hit+=4.4")
        .to(dark, { opacity: 0.5, duration: 1.8, ease: "sine.inOut" }, "hit+=4.6");

      skip.current = () => tl.progress(1);
    }, section);

    return () => {
      ctx.revert();
      gsap.ticker.remove(follow);
      skip.current = null;
      set("done"); // never leave other pages hidden
    };
  }, []);

  return (
    <>
      <div ref={root} className={`${className ?? ""} intro-lit`}>
        {children}
      </div>
      <button type="button" className="btn btn-ghost intro-skip" onClick={() => skip.current?.()}>
        Skip intro
      </button>
    </>
  );
}
