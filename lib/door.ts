import { gsap } from "gsap";
import type Lenis from "lenis";

/**
 * Shared hand-offs for the door scene. The scene (components/DoorScene) registers itself here, the form
 * (components/IntakeForm) drives it, and the page-wide light overlay (components/DoorTransition) lives in the
 * layout so it survives the route change from "/" to "/quiz".
 */
export type DoorHandle = {
  /** Swing the door open; resolves when it is open. */
  open(): Promise<void>;
  /** Close it again (the request failed). */
  close(): void;
  /** Walk through: the doorway grows until its light fills the screen. Resolves when the screen is full. */
  enter(): Promise<void>;
  /** Run the rest of the scene quickly. */
  skip(): void;
};

let handle: DoorHandle | null = null;
export const doorScene = {
  set(h: DoorHandle | null) {
    handle = h;
  },
  get() {
    return handle;
  },
};

/** The Lenis instance, so the scene can freeze scrolling while it plays. */
export const smooth: { lenis: Lenis | null } = { lenis: null };

let overlay: HTMLElement | null = null;
export const setOverlay = (el: HTMLElement | null) => {
  overlay = el;
};

/** Grow a circle of warm light from (cx, cy) until it covers the screen. */
export function coverFrom(cx: number, cy: number, duration = 1.3) {
  const el = overlay;
  const size = Math.hypot(window.innerWidth, window.innerHeight) * 1.1;
  const r = { v: 0 };
  gsap.set(el, { autoAlpha: 1 });
  return gsap.to(r, {
    v: size,
    duration,
    ease: "power2.in",
    onUpdate: () => {
      if (el) el.style.clipPath = `circle(${r.v}px at ${cx}px ${cy}px)`;
    },
  });
}

/** On the quiz page: the light fades away and the questions rise in (CSS, html[data-door="in"]). */
export function revealOverlay() {
  const el = overlay;
  if (!el) return;
  gsap.to(el, {
    autoAlpha: 0,
    duration: 1.6,
    delay: 0.25,
    ease: "sine.inOut",
    onComplete: () => {
      el.style.clipPath = "";
    },
  });
  window.setTimeout(() => document.documentElement.removeAttribute("data-door"), 6000);
}
