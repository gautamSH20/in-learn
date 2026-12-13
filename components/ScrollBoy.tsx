"use client";

import { gsap } from "gsap";
import { useEffect, useRef } from "react";

/**
 * The boy from the landing scene, as a scroll companion.
 *  - The first time the page scrolls he hops off the street (lantern raised) and starts to walk down the page.
 *  - He is driven by scroll position: scroll and he walks, stop and he settles into a standing pose, scroll
 *    back up and he walks back (turning to face the way he goes).
 *  - His route changes as you go: a zigzag across the cards, a wave, then three hops side to side, then
 *    he settles in the middle by the form.
 *  - Back at the top he is exactly on the street spot again and the original boy takes over.
 * His walk cycle is driven by distance walked, not time, so the legs stop when he does.
 */

type Seg = { p: number; x: number; mode: "walk" | "wave" | "hop" };

// Route waypoints: p is how far down the page (0..1), x is the share of the screen width.
const ROUTE: Seg[] = [
  { p: 0.1, x: 0.8, mode: "walk" },
  { p: 0.2, x: 0.12, mode: "walk" }, // zigzag across the cards
  { p: 0.3, x: 0.88, mode: "walk" },
  { p: 0.4, x: 0.12, mode: "walk" },
  { p: 0.58, x: 0.5, mode: "wave" }, // an S-curve down the middle
  { p: 0.7, x: 0.15, mode: "hop" }, // three hops, side to side
  { p: 0.8, x: 0.85, mode: "hop" },
  { p: 0.88, x: 0.2, mode: "hop" },
  { p: 1, x: 0.9, mode: "walk" },
];

const ss = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};

/** Where the route puts him for a page progress p: x share (0..1) and an extra lift in px (hops). */
function route(p: number) {
  let prev = { p: 0.1, x: ROUTE[0].x };
  for (const s of ROUTE) {
    if (p <= s.p) {
      const t = (p - prev.p) / (s.p - prev.p || 1);
      if (s.mode === "wave") {
        const base = prev.x + (s.x - prev.x) * ss(t);
        return { x: Math.min(0.95, Math.max(0.05, base + 0.3 * Math.sin(t * Math.PI * 3) * Math.sin(t * Math.PI))), lift: 0 };
      }
      if (s.mode === "hop") {
        // sit, then spring across: x moves over the middle of the segment, with a high arc
        const m = ss((t - 0.15) / 0.7);
        return { x: prev.x + (s.x - prev.x) * m, lift: 80 * Math.sin(Math.PI * m) };
      }
      return { x: prev.x + (s.x - prev.x) * ss(t) * 0.35 + (s.x - prev.x) * t * 0.65, lift: 0 };
    }
    prev = s;
  }
  return { x: prev.x, lift: 0 };
}

export function ScrollBoy() {
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = wrap.current;
    if (!root) return;
    const q = <T extends Element = SVGGElement>(sel: string) => root.querySelector<T>(sel)!;
    const flip = q(".sb-flip");
    const squash = q(".sb-squash");
    const body = q(".sb-body");
    const head = q(".sb-head");
    const legB = q(".sb-leg-b");
    const legF = q(".sb-leg-f");
    const armB = q(".sb-arm-b");
    const armF = q(".sb-arm-f");
    const hero = document.querySelector<SVGGElement>(".intro-child");
    const heroBody = document.querySelector<SVGGElement>(".intro-child .c-body");
    const heroHead = document.querySelector<SVGGElement>(".intro-child .c-head");
    const heroLeg = document.querySelector<SVGGElement>(".intro-child .c-leg-b");
    if (!hero || !heroBody || !heroHead || !heroLeg) return;

    const BODY = 72; // boy height in drawing units
    let size = 1; // resting scale, set from the screen width
    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let maxScroll = 1;
    // where the original boy's feet are on the page (document coordinates) and how big he is
    let anchor = { x: 0, y: 0, scale: 1 };

    const measure = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      size = vw < 640 ? 0.8 : 1.1;
      maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const b = heroBody.getBoundingClientRect();
      const h = heroHead.getBoundingClientRect();
      const l = heroLeg.getBoundingClientRect();
      if (h.height > 0 && b.width > 0) {
        anchor = {
          x: b.left + b.width / 2 + window.scrollX,
          y: l.bottom + window.scrollY,
          scale: (l.bottom - h.top) / BODY,
        };
      }
    };

    gsap.set(root, { autoAlpha: 0 });
    gsap.set(root, { transformOrigin: "0 0" });
    gsap.set([legB, legF, armB, armF], { transformOrigin: "50% 0%" });
    gsap.set(armF, { rotation: 72 });
    gsap.set(head, { transformOrigin: "50% 100%" });
    gsap.set(squash, { transformOrigin: "0 0" });
    gsap.set(flip, { transformOrigin: "0 0" });

    let active = false; // the follower is shown (page scrolled off the top)
    const cur = { x: 0, y: 0, s: 1 };
    const J = { t: 0, on: false }; // the first hop
    let amp = 0; // how hard he is walking (0 stands, 1 walks)
    let phase = 0;
    let facing = 1; // 1 = faces left (as drawn), -1 = faces right
    let still = 0; // seconds since he last moved
    const STRIDE = 38; // px of screen travel per full stride

    const target = () => {
      const y = window.scrollY;
      const p = Math.min(1, y / maxScroll);
      const r = route(p);
      const b = ss(p / 0.1); // 0: still at the street spot, 1: on the route
      const ax = anchor.x - window.scrollX;
      const ay = anchor.y - y;
      const margin = vw < 640 ? 0.1 : 0.07;
      const rx = vw * (margin + (1 - 2 * margin) * r.x);
      const ry = Math.min(vh - 28, Math.max(110, vh * (0.32 + 0.5 * p)));
      return {
        x: ax + (rx - ax) * b,
        y: ay + (ry - ay) * b - r.lift * b,
        s: anchor.scale + (size - anchor.scale) * b,
        lift: r.lift * b,
      };
    };

    const show = (on: boolean) => {
      active = on;
      gsap.set(hero, { autoAlpha: on ? 0 : 1 });
      gsap.set(root, { autoAlpha: on ? 1 : 0 });
    };

    // He hops off the street: crouch, spring up with the lantern raised, land with a small squash.
    const hop = () => {
      J.on = true;
      J.t = 0;
      gsap
        .timeline({ onComplete: () => void (J.on = false) })
        .to(squash, { scaleY: 0.84, duration: 0.16, ease: "power2.out" })
        .to(armF, { rotation: 170, duration: 0.3, ease: "power2.out" }, "<")
        .to(squash, { scaleY: 1.08, duration: 0.12, ease: "power2.out" })
        .to(J, { t: 1, duration: 0.7, ease: "none" }, "<")
        .to(squash, { scaleY: 0.88, duration: 0.1, ease: "power2.in" })
        .to(squash, { scaleY: 1, duration: 0.35, ease: "elastic.out(1, 0.5)" })
        .to(armF, { rotation: 72, duration: 0.4, ease: "power2.inOut" }, "<");
    };

    let last = performance.now();
    let ready = false; // the intro has finished
    const tick = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (document.documentElement.getAttribute("data-intro") === "run") return;
      if (!ready) {
        ready = true;
        measure();
      }
      const y = window.scrollY;
      const tg = target();

      if (!active) {
        if (y > 2) {
          // first scroll: take over from the boy standing by the pole
          cur.x = tg.x;
          cur.y = anchor.y - y;
          cur.s = anchor.scale;
          show(true);
          hop();
        } else return;
      }

      // follow the scroll with a little lag, so he walks after it rather than being glued to it
      const k = 1 - Math.exp(-dt * 6.5);
      const px = cur.x;
      const py = cur.y;
      cur.x += (tg.x - cur.x) * k;
      cur.y += (tg.y - cur.y) * k;
      cur.s += (tg.s - cur.s) * k;
      const jump = J.on ? 74 * Math.sin(Math.PI * J.t) : 0;
      const dx = cur.x - px;
      const dist = Math.hypot(dx, cur.y - py);
      const air = tg.lift > 6 || J.on;

      // walk when moving, rest when still; amp eases so he never snaps
      const moving = dist > 0.12 * (dt * 60);
      still = moving ? 0 : still + dt;
      amp += ((moving && !air ? 1 : 0) - amp) * (1 - Math.exp(-dt * 12));
      if (moving) phase += (dist / STRIDE) * Math.PI * 2;
      if (Math.abs(dx) > 0.35 * (dt * 60)) {
        const f = dx > 0 ? -1 : 1;
        if (f !== facing) {
          facing = f;
          gsap.to(flip, { scaleX: f, duration: 0.22, ease: "power2.inOut", overwrite: true });
        }
      }

      const w = Math.sin(phase) * amp;
      if (air) {
        // tucked legs while he is in the air
        gsap.set(legB, { rotation: 38 });
        gsap.set(legF, { rotation: -26 });
        gsap.set(armB, { rotation: -60 });
      } else {
        gsap.set(legB, { rotation: 26 * w });
        gsap.set(legF, { rotation: -26 * w });
        gsap.set(armB, { rotation: -22 * w });
      }
      gsap.set(body, { y: -1.6 * Math.abs(Math.cos(phase)) * amp });
      // standing: look about now and then
      gsap.set(head, { rotation: still > 1.2 ? 12 * Math.sin((still - 1.2) * 1.4) : 0 });

      gsap.set(root, { x: cur.x, y: cur.y - jump, scale: cur.s });

      // back on the street: swap to the original boy once he has settled there
      if (y <= 2 && !J.on && Math.hypot(cur.x - tg.x, cur.y - tg.y) < 1.5) {
        show(false);
        gsap.set(squash, { scaleY: 1 });
      }
    };

    const onResize = () => measure();
    const ro = new ResizeObserver(onResize);
    ro.observe(document.body);
    window.addEventListener("resize", onResize);
    gsap.ticker.add(tick);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", onResize);
      gsap.ticker.remove(tick);
      gsap.killTweensOf([root, flip, squash, armF, J]);
      gsap.set(hero, { autoAlpha: 1 });
    };
  }, []);

  // The origin of the drawing is his feet, so position/scale act from the ground.
  return (
    <div ref={wrap} aria-hidden="true" className="scroll-boy pointer-events-none fixed top-0 left-0 z-10">
      <svg viewBox="-50 -84 100 90" width="100" height="90" className="absolute overflow-visible" style={{ left: -50, top: -84 }}>
        <defs>
          <radialGradient id="sbGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffd27a" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#ffb040" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g className="sb-flip">
          <g className="sb-squash">
            {/* a rim of warm light so the dark figure reads against the dark page */}
            <g fill="#03060d" stroke="rgba(255,210,122,0.55)" strokeWidth="0.8">
              <g className="sb-arm-b" transform="translate(0 -50)">
                <rect x="-2.5" y="0" width="5" height="22" rx="2.5" />
              </g>
              <g className="sb-leg-b" transform="translate(0 -26)">
                <rect x="-3.5" y="0" width="7" height="24" rx="3" />
                <rect x="-10" y="22" width="13" height="4" rx="2" />
              </g>
              <g className="sb-body">
                <rect x="-8" y="-54" width="16" height="30" rx="5" />
                <g className="sb-head">
                  <circle cx="0" cy="-62" r="8" />
                  <path d="M-7 -64 L-12.5 -60.5 L-7 -58.5 Z" />
                </g>
              </g>
              <g className="sb-leg-f" transform="translate(0 -26)">
                <rect x="-3.5" y="0" width="7" height="24" rx="3" />
                <rect x="-10" y="22" width="13" height="4" rx="2" />
              </g>
              <g className="sb-arm-f" transform="translate(0 -50)">
                <rect x="-2.5" y="0" width="5" height="22" rx="2.5" />
                <g transform="translate(0 22) rotate(-72)">
                  <circle r="30" fill="url(#sbGlow)" stroke="none" />
                  <path d="M-3 -4 q3 -5 6 0" fill="none" stroke="#caa456" strokeWidth="1.2" />
                  <rect x="-4" y="-3" width="8" height="10" rx="1.5" fill="#ffd27a" stroke="none" />
                </g>
              </g>
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}
