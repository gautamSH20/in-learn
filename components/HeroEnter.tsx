"use client";

import { gsap } from "gsap";
import { useLayoutEffect, useRef } from "react";

// Full page loads replay the intro; coming back to "/" inside the app does not.
let played = false;

const set = (v: string) => document.documentElement.setAttribute("data-intro", v);

/**
 * The landing intro. Everything starts dark. A child walks in from the right, kicks the lamp post,
 * the lamp flickers and settles into a steady glow, and then its light spreads out and reveals the
 * headline, the header and the rest of the page. globals.css hides the page while
 * html[data-intro="run"]; this component runs the timeline and finishes by setting "done".
 * Reduced motion never enters "run", so the finished, lit scene is shown at once.
 */
export function HeroEnter({ className, children }: { className?: string; children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    const section = el?.closest("section");
    if (!el || !section) return;
    if (played || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      set("done");
      return;
    }
    set("run");

    const q = <T extends Element>(sel: string) => section.querySelector<T>(sel)!;
    const night = q(".intro-night");
    const dim = q(".intro-dim");
    const light = q(".intro-light");
    const lamp = q(".intro-lamp");
    const child = q(".intro-child");
    const head = q(".intro-lamp-head");
    const grad = q("#dimGrad");
    const legB = q(".c-leg-b");
    const legF = q(".c-leg-f");
    const armB = q(".c-arm-b");
    const armF = q(".c-arm-f");
    const body = q(".c-body");
    const sil = section.querySelectorAll(".intro-sil");
    const chrome = [document.querySelector("header"), document.querySelector("footer"), ...document.querySelectorAll(".intro-rest")];
    const lines = el.querySelectorAll("[data-enter]");

    // Where the lamp sits inside the text block, so the reveal spreads out from it.
    const place = () => {
      const h = head.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      el.style.setProperty("--lx", `${h.left + h.width / 2 - r.left}px`);
      el.style.setProperty("--ly", `${h.top + h.height / 2 - r.top}px`);
    };
    place();

    const ctx = gsap.context(() => {
      const pivot = { transformOrigin: "50% 0%" };
      gsap.set([legB, legF, armB, armF], pivot);
      gsap.set(child, { x: 1500, autoAlpha: 1 });
      gsap.set(light, { opacity: 0 });
      gsap.set(dim, { autoAlpha: 1 });

      // Walk cycle: legs and arms swing in opposition, the body bobs.
      const walk = [
        gsap.fromTo(legB, { rotation: -26 }, { rotation: 26, duration: 0.25, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }),
        gsap.fromTo(legF, { rotation: 26 }, { rotation: -26, duration: 0.25, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }),
        gsap.fromTo(armB, { rotation: 22 }, { rotation: -22, duration: 0.25, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }),
        gsap.fromTo(armF, { rotation: -22 }, { rotation: 22, duration: 0.25, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }),
        gsap.fromTo(body, { y: 0 }, { y: -1.6, duration: 0.125, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }),
      ];

      // L.v is the lamp's brightness (flickers), L.g is how far its light has spread.
      const L = { v: 0, g: 0 };
      const apply = () => {
        gsap.set(light, { opacity: L.v });
        grad.setAttribute("r", String((140 + 1500 * L.g) * (0.3 + 0.7 * L.v)));
      };

      apply(); // start unlit: no brightness, a tiny light hole

      const tl = gsap.timeline({
        onComplete: () => {
          set("done");
          played = true;
        },
      });

      tl.add(() => walk.forEach((t) => t.play()), 0.6)
        .to(child, { x: 1328, duration: 3.4, ease: "power1.out" }, 0.6)
        .add(() => walk.forEach((t) => t.pause()))
        .to([legB, legF, armB, armF], { rotation: 0, duration: 0.25 }, ">")
        .to(body, { y: 0, duration: 0.2 }, "<")
        // wind up, then kick the post
        .to(legF, { rotation: -30, duration: 0.3, ease: "power2.out" }, ">+0.35")
        .to(armB, { rotation: 20, duration: 0.3 }, "<")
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
            svgOrigin: "1285 510",
            ease: "sine.inOut",
          },
          "hit",
        )
        .to(legF, { rotation: 0, duration: 0.55, ease: "power2.out" }, "hit+=0.25")
        .to(armB, { rotation: 0, duration: 0.4 }, "hit+=0.25")
        // flicker, then a steady glow
        .to(
          L,
          {
            keyframes: [
              { v: 0.8, duration: 0.04 },
              { v: 0, duration: 0.08 },
              { v: 0.5, duration: 0.05 },
              { v: 0, duration: 0.14 },
              { v: 1, duration: 0.05 },
              { v: 0.15, duration: 0.09 },
              { v: 0.7, duration: 0.06 },
              { v: 0.05, duration: 0.2 },
              { v: 1, duration: 0.06 },
              { v: 0.6, duration: 0.07 },
              { v: 1, duration: 0.2 },
            ],
            ease: "none",
            onUpdate: apply,
          },
          "hit+=0.05",
        )
        .addLabel("steady")
        // the lamp is fully lit: its light spreads out and reveals the whole site
        .to(L, { g: 1, duration: 2.6, ease: "power2.inOut", onUpdate: apply }, "steady+=0.15")
        .to(el, { "--r": "2600px", duration: 2.6, ease: "power2.inOut" }, "steady+=0.15")
        .from(lines, { y: 14, duration: 1.2, stagger: 0.1, ease: "power3.out" }, "steady+=0.6")
        .to(night, { autoAlpha: 0, duration: 2.2, ease: "power1.inOut" }, "steady+=0.15")
        .to(sil, { fill: "#03101f", duration: 1.2 }, "steady+=0.4")
        .to(chrome, { autoAlpha: 1, duration: 1.3, ease: "power1.out" }, "steady+=1.4")
        .to(dim, { autoAlpha: 0, duration: 0.6 }, ">-0.4");
    }, section);

    return () => {
      ctx.revert();
      set("done"); // never leave other pages hidden
    };
  }, []);

  return (
    <div ref={root} className={`${className ?? ""} intro-lit`}>
      {children}
    </div>
  );
}
