"use client";

import { gsap } from "gsap";
import { useLayoutEffect, useRef, useState } from "react";
import { coverFrom, doorScene, smooth } from "@/lib/door";

/**
 * A closed door beside the form card. IntakeForm drives it through lib/door:
 *  open()  - the door swings open slowly and warm light spills out (while the questions are being written)
 *  enter() - the doorway grows until its light fills the screen, then the route changes to /quiz
 *  close() - the request failed: the door swings shut again
 * Scrolling is frozen while it plays. A "Skip" button speeds the rest of the scene up.
 */
export function DoorScene() {
  const root = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = <T extends Element = HTMLElement>(s: string) => el.querySelector<T>(s)!;
    const frame = q(".door-frame");
    const leaf = q(".door-leaf");
    const room = q(".door-room");
    const spill = q(".door-spill");
    const handle = q(".door-handle");
    gsap.set(leaf, { transformOrigin: "0% 50%" });

    let tl: gsap.core.Timeline | null = null;
    let pulse: gsap.core.Tween | null = null;
    const lock = (on: boolean) => {
      setPlaying(on);
      if (on) smooth.lenis?.stop();
      else smooth.lenis?.start();
      document.documentElement.style.overflow = on ? "hidden" : "";
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") tl?.timeScale(5);
    };

    // Coming back from the quiz (browser Back, or a restored page): the door is still open and zoomed from the
    // trip through it. Put it back to that pose and let it swing shut, slowly.
    const KEY = "door-entered";
    const settle = () => {
      if (!sessionStorage.getItem(KEY)) return;
      pulse?.kill();
      tl?.kill();
      gsap.killTweensOf([frame, leaf, room, spill]);
      document.documentElement.removeAttribute("data-door");
      document.documentElement.style.overflow = "";
      setPlaying(false);
      smooth.lenis?.start();
      gsap.set(frame, { scale: 1 });
      gsap.set(leaf, { rotationY: 76 });
      gsap.set(room, { opacity: 1 });
      gsap.set(spill, { opacity: 1, scaleX: 1.35 });
      tl = gsap
        .timeline({ delay: 0.6, onComplete: () => sessionStorage.removeItem(KEY) })
        .to(leaf, { rotationY: 0, duration: 1.6, ease: "power2.inOut" })
        .to(room, { opacity: 0.2, duration: 1.6, ease: "sine.inOut" }, 0)
        .to(spill, { opacity: 0.25, scaleX: 1, duration: 1.6, ease: "sine.inOut" }, 0);
    };
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) settle();
    };
    window.addEventListener("pageshow", onShow);
    settle();

    doorScene.set({
      open() {
        lock(true);
        window.addEventListener("keydown", onKey);
        return new Promise<void>((resolve) => {
          tl?.kill();
          tl = gsap
            .timeline({
              onComplete: () => {
                // hold on the bright doorway while we wait for the questions
                pulse = gsap.to([room, spill], { opacity: 0.82, duration: 1.1, ease: "sine.inOut", yoyo: true, repeat: -1 });
                resolve();
              },
            })
            .to(handle, { rotation: 22, duration: 0.3, ease: "power2.out" })
            .to(handle, { rotation: 0, duration: 0.25, ease: "power2.inOut" })
            .to(room, { opacity: 1, duration: 2.4, ease: "sine.inOut" }, 0.45)
            .to(spill, { opacity: 1, scaleX: 1.35, duration: 2.4, ease: "sine.inOut" }, 0.45)
            .to(leaf, { rotationY: 76, duration: 2.3, ease: "power2.inOut" }, 0.5);
        });
      },
      close() {
        pulse?.kill();
        tl?.kill();
        tl = gsap
          .timeline({ onComplete: () => lock(false) })
          .to(leaf, { rotationY: 0, duration: 0.9, ease: "power2.inOut" })
          .to([room, spill], { opacity: 0.2, scaleX: 1, duration: 0.9, ease: "sine.inOut" }, 0);
        window.removeEventListener("keydown", onKey);
      },
      enter() {
        pulse?.kill();
        tl?.kill();
        const r = room.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        return new Promise<void>((resolve) => {
          gsap.set(frame, { transformOrigin: "50% 60%" });
          gsap.to(frame, { scale: 2.1, duration: 1.4, ease: "power2.in" });
          coverFrom(cx, cy, 1.3).eventCallback("onComplete", () => {
            window.removeEventListener("keydown", onKey);
            sessionStorage.setItem(KEY, "1");
            document.documentElement.style.overflow = "";
            smooth.lenis?.start();
            resolve();
          });
        });
      },
      skip() {
        tl?.timeScale(5);
      },
    });
    return () => {
      doorScene.set(null);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pageshow", onShow);
      pulse?.kill();
      tl?.kill();
      gsap.killTweensOf([frame, leaf, room, spill, handle]);
      document.documentElement.style.overflow = "";
      smooth.lenis?.start();
    };
  }, []);

  return (
    <div ref={root} aria-hidden={playing ? undefined : true} className="door-scene">
      <div className="door-frame">
        <div className="door-room" />
        <div className="door-leaf">
          <div className="door-panels">
            <span />
            <span />
            <span />
            <span />
          </div>
          <div className="door-handle" />
        </div>
      </div>
      <div className="door-spill" />
      {playing && (
        <button type="button" className="door-skip" onClick={() => doorScene.get()?.skip()}>
          Skip animation
        </button>
      )}
    </div>
  );
}
