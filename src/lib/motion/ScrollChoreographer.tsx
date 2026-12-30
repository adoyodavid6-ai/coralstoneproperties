"use client";

import { useEffect } from "react";
import type { MotionTier } from "./tier";

/**
 * The server-component-friendly reveal system. Server JSX opts in with plain
 * attributes, no client wrappers needed:
 *
 *   data-animate              fade-up (default)
 *   data-animate="fade"       opacity only
 *   data-animate="scale"      scale + fade
 *   data-animate="line"       scaleX 0 → 1 (hairlines/dividers)
 *   data-animate-delay="0.2"  seconds
 *   data-animate-group        on a container: stagger its direct children
 *
 * Content is visible by default and nothing here ever hides it. As an element
 * scrolls into view we play one short animation on it, which the browser drops
 * when it ends. If this script is late, fails or never runs, the page is simply
 * still. A MutationObserver picks up content that arrives after the first scan,
 * such as streamed or freshly filtered search results.
 */
const SELECTOR = "[data-animate], [data-animate-group]";
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const DURATION = 700;
const STAGGER = 70;

const FROM: Record<string, Keyframe> = {
  up: { opacity: 0, transform: "translateY(28px)" },
  fade: { opacity: 0 },
  scale: { opacity: 0, transform: "scale(0.92)" },
  line: { transform: "scaleX(0)", transformOrigin: "left center" },
};

function play(el: Element) {
  const group = el.hasAttribute("data-animate-group");
  const variant = el.getAttribute(group ? "data-animate-group" : "data-animate") || "up";
  const from = FROM[variant] ?? FROM.up;
  const delay = (parseFloat(el.getAttribute("data-animate-delay") || "0") || 0) * 1000;
  const targets = group ? Array.from(el.children) : [el];
  targets.forEach((target, i) =>
    target.animate([from, {}], {
      duration: DURATION,
      delay: delay + Math.min(i, 8) * STAGGER,
      easing: EASE,
      fill: "backwards",
    }),
  );
}

export function ScrollChoreographer({ tier }: { tier: MotionTier | null }) {
  useEffect(() => {
    if (tier === null || tier === "off") return;
    if (!("IntersectionObserver" in window) || !("animate" in Element.prototype)) return;

    const seen = new WeakSet<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        io.unobserve(entry.target);
        play(entry.target);
      }
    });

    const scan = (root: ParentNode) => {
      for (const el of root.querySelectorAll(SELECTOR)) {
        if (seen.has(el)) continue;
        seen.add(el);
        // Already on screen: leave it alone, so nothing visible blinks out.
        if (el.getBoundingClientRect().top < window.innerHeight) continue;
        io.observe(el);
      }
    };

    scan(document);
    let queued = 0;
    const mo = new MutationObserver(() => {
      if (queued) return;
      queued = requestAnimationFrame(() => {
        queued = 0;
        scan(document);
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(queued);
      mo.disconnect();
      io.disconnect();
    };
  }, [tier]);

  return null;
}
