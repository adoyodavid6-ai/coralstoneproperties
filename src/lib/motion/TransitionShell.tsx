"use client";

import { useEffect, useRef } from "react";
import { getMotionTier } from "./tier";

let firstLoad = true;

/**
 * Entrance-only page transition, played on App Router navigations (mounted from
 * app/template.tsx, which remounts per route). A hairline sweeps across the top
 * while the page rises in. The first load is left still: the server-rendered
 * page is already on screen, and hiding it again would delay it. The browser
 * drops each animation when it ends, so content can never be left hidden.
 */
export function TransitionShell({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const sweepRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (firstLoad) {
      firstLoad = false;
      return;
    }
    if (getMotionTier() === "off") return;
    sweepRef.current?.animate?.(
      [
        { transform: "scaleX(0)", opacity: 1 },
        { transform: "scaleX(1)", opacity: 1, offset: 0.7 },
        { transform: "scaleX(1)", opacity: 0 },
      ],
      { duration: 650, easing: "ease-in-out" },
    );
    ref.current?.animate?.(
      [{ opacity: 0, transform: "translateY(24px)" }, {}],
      { duration: 500, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  }, []);

  return (
    <>
      <div
        ref={sweepRef}
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 z-[80] h-px origin-left bg-ink/50 opacity-0"
      />
      <div ref={ref}>{children}</div>
    </>
  );
}
