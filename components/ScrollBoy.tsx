"use client";

import { gsap } from "gsap";
import { useEffect, useRef } from "react";

/**
 * The boy from the landing scene, as a scroll companion that visits checkpoints.
 *  1. First scroll: he hops off the street (lantern raised) and floats down to the left of "How it works".
 *  2. He stays beside that section while it is on screen.
 *  3. He glides to "What you finish with" and hangs around, wandering slowly.
 *  4. He walks to the "Start here" card, sits on its top edge with his legs swinging, and stays there.
 * Scroll back up and he retraces it; at the top the original boy takes over. The checkpoints come from the
 * real sections (measured), so they hold at any screen size. His walk cycle is driven by distance walked, so
 * his legs stop when he does. Pair with SmoothScroll (Lenis) so the scroll position itself is continuous.
 */

const ss = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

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
    const howEl = document.getElementById("how");
    const finEl = document.getElementById("finish");
    const cardEl = document.querySelector<HTMLElement>("#start .glass");
    if (!hero || !heroBody || !heroHead || !heroLeg || !howEl || !finEl || !cardEl) return;

    const BODY = 72; // boy height in drawing units
    let size = 1; // resting scale, set from the screen width
    let vw = window.innerWidth;
    let vh = window.innerHeight;
    // where the original boy's feet are on the page (document coordinates) and how big he is
    let anchor = { x: 0, y: 0, scale: 1 };
    // checkpoints, as scroll positions: T[0] arrives beside "How it works", T[1] leaves it, T[2] reaches
    // "What you finish with", T[3] leaves it, T[4] is seated on the Start card.
    let T = [1, 2, 3, 4, 5];
    let gx = 40; // x of the left gutter beside "How it works"
    let card = { x: 0, y: 0 }; // where he sits, in document coordinates (feet)

    const measure = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      size = vw < 640 ? 0.8 : 1.1;
      const sy = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const b = heroBody.getBoundingClientRect();
      const h = heroHead.getBoundingClientRect();
      const l = heroLeg.getBoundingClientRect();
      if (h.height > 0 && b.width > 0) {
        anchor = { x: b.left + b.width / 2 + window.scrollX, y: l.bottom + sy, scale: (l.bottom - h.top) / BODY };
      }
      const how = howEl.getBoundingClientRect();
      const fin = finEl.getBoundingClientRect();
      const c = cardEl.getBoundingClientRect();
      gx = Math.max(vw < 640 ? 30 : 44, how.left / 2);
      // hip on the card's top edge, so his legs hang over the card face
      card = { x: c.left + c.width * (vw < 640 ? 0.84 : 0.93), y: c.top + sy + 26 * size };
      const g = vh * 0.25;
      const t = [
        Math.max(vh * 0.65, how.top + sy - vh * 0.85),
        how.bottom + sy - vh * 0.65,
        fin.top + sy - vh * 0.5,
        fin.bottom + sy - vh * 0.75,
        c.top + sy - vh * 0.62,
      ];
      for (let i = 1; i < 5; i++) t[i] = Math.max(t[i], t[i - 1] + g);
      t[4] = Math.min(t[4], maxScroll - 2);
      for (let i = 3; i >= 0; i--) t[i] = Math.min(t[i], t[i + 1] - g);
      T = t;
    };

    gsap.set(root, { autoAlpha: 0, transformOrigin: "0 0" });
    gsap.set([legB, legF, armB, armF], { transformOrigin: "50% 0%" });
    gsap.set(armF, { rotation: 72 });
    gsap.set(head, { transformOrigin: "50% 100%" });
    gsap.set(squash, { svgOrigin: "0 0" });
    gsap.set(flip, { svgOrigin: "0 0" });

    let active = false; // the follower is shown (page scrolled off the top)
    const cur = { x: 0, y: 0, s: 1 };
    const J = { t: 0, on: false }; // the first hop
    let amp = 0; // how hard he is walking (0 stands, 1 walks)
    let phase = 0;
    let facing = 1; // 1 = faces left (as drawn), -1 = faces right
    let still = 0; // seconds since he last moved
    let sit = 0; // 0 standing/walking, 1 seated on the card
    const STRIDE = 38; // px of screen travel per full stride

    // He strolls slowly along the lower part of the screen while "What you finish with" is shown.
    const stroll = (time: number) => ({
      x: vw * (0.5 + 0.38 * Math.sin(time * 0.33)),
      y: vh * 0.8 + 6 * Math.sin(time * 1.1),
    });
    // He floats beside "How it works".
    const park = (time: number) => ({ x: gx, y: vh * 0.55 + 4 * Math.sin(time * 1.6) });

    const target = (s: number, time: number) => {
      const home = { x: anchor.x - window.scrollX, y: anchor.y - s };
      const seat = { x: card.x - window.scrollX, y: card.y - s };
      const a = park(time);
      const w = stroll(time);
      let x: number, y: number, sc = size, sitW = 0;
      if (s <= T[0]) {
        // street -> left of "How it works": leave the street over the first part, then float straight over
        const b = ss(s / (T[0] * 0.5));
        const f = ss(s / T[0]);
        const sx = lerp(home.x, a.x, f);
        const sy2 = lerp(home.y, a.y, f);
        x = lerp(home.x, sx, b);
        y = lerp(home.y, sy2, b);
        sc = lerp(anchor.scale, size, b);
      } else if (s <= T[1]) {
        x = a.x;
        y = a.y;
      } else if (s <= T[2]) {
        const f = ss((s - T[1]) / (T[2] - T[1]));
        x = lerp(a.x, w.x, f);
        y = lerp(a.y, w.y, f);
      } else if (s <= T[3]) {
        x = w.x;
        y = w.y;
      } else if (s <= T[4]) {
        const f = ss((s - T[3]) / (T[4] - T[3]));
        x = lerp(w.x, seat.x, f);
        y = lerp(w.y, seat.y, f);
        sitW = ss((f - 0.7) / 0.3);
      } else {
        x = seat.x;
        y = seat.y;
        sitW = 1;
      }
      return { x, y, s: sc, sit: sitW, dwell: s > T[0] && s <= T[1] };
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
      const time = now / 1000;
      const tg = target(y, time);

      if (!active) {
        if (y > 2) {
          // first scroll: take over from the boy standing by the pole
          cur.x = anchor.x - window.scrollX;
          cur.y = anchor.y - y;
          cur.s = anchor.scale;
          show(true);
          hop();
        } else return;
      }

      // follow with only a little lag: the scroll itself is already smoothed (Lenis)
      const k = 1 - Math.exp(-dt * 12);
      const px = cur.x;
      const py = cur.y;
      cur.x += (tg.x - cur.x) * k;
      cur.y += (tg.y - cur.y) * k;
      cur.s += (tg.s - cur.s) * k;
      sit += (tg.sit - sit) * (1 - Math.exp(-dt * 7));
      const jump = J.on ? 74 * Math.sin(Math.PI * J.t) : 0;
      const dx = cur.x - px;
      const dist = Math.hypot(dx, cur.y - py);
      const air = J.on;

      // walk when moving, rest when still; amp eases so he never snaps
      const moving = dist > 0.12 * (dt * 60);
      still = moving ? 0 : still + dt;
      amp += ((moving && !air ? 1 : 0) - amp) * (1 - Math.exp(-dt * 12));
      if (moving) phase += (dist / STRIDE) * Math.PI * 2;
      let f = facing;
      if (Math.abs(dx) > 0.35 * (dt * 60)) f = dx > 0 ? -1 : 1;
      else if (tg.dwell && still > 0.5) f = -1; // parked beside the section: turn to face it
      if (f !== facing) {
        facing = f;
        gsap.to(flip, { scaleX: f, duration: 0.22, ease: "power2.inOut", overwrite: true });
      }

      const w = Math.sin(phase) * amp;
      // seated: legs dangle and swing over the edge, torso still
      const sw = Math.sin(time * 2.4);
      const lb = air ? 38 : lerp(26 * w, 8 + 17 * sw, sit);
      const lf = air ? -26 : lerp(-26 * w, 8 - 17 * sw, sit);
      gsap.set(legB, { rotation: lb });
      gsap.set(legF, { rotation: lf });
      gsap.set(armB, { rotation: air ? -60 : lerp(-22 * w, 10, sit) });
      gsap.set(body, { y: -1.6 * Math.abs(Math.cos(phase)) * amp * (1 - sit) });
      // standing: look about now and then
      gsap.set(head, { rotation: still > 1.2 && sit < 0.5 ? 12 * Math.sin((still - 1.2) * 1.4) : sit * 6 * Math.sin(time * 0.9) });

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
