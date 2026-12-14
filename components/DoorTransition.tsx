"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { revealOverlay, setOverlay } from "@/lib/door";

/** A page-wide sheet of warm light, kept in the layout so it carries from the door scene onto the quiz page. */
export function DoorTransition() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname === "/quiz" && document.documentElement.getAttribute("data-door") === "in") revealOverlay();
  }, [pathname]);
  return <div ref={setOverlay} aria-hidden="true" className="door-overlay" />;
}
