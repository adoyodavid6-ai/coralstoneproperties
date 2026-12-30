"use client";

import { useEffect, useState } from "react";

import { useMotion } from "@/lib/motion/MotionProvider";

/**
 * Hero background that gently crossfades ("flips") through a set of verified
 * property photos. Replaces the old single looping video.
 *
 * - All frames live in `/media/hero/hero-NN.webp` (1920-wide, ~200-400KB each).
 * - The first frame paints instantly (SSR + priority). Each later frame is
 *   fetched only while the one before it is showing, so a short visit never
 *   downloads all twelve.
 * - Reduced-motion / data-saver visitors get the first frame as a static still.
 */
const COUNT = 12;
const IMAGES = Array.from(
  { length: COUNT },
  (_, i) => `/media/hero/hero-${String(i + 1).padStart(2, "0")}.webp`,
);

/** Phones crop the sides off, so they need a picture about 1.3 screens wide. */
const srcSetFor = (src: string) => `${src.replace(".webp", "-960.webp")} 960w, ${src} 1920w`;
const SIZES = "(max-width: 640px) 130vw, 100vw";

// How long each photo holds before flipping, and how long the crossfade runs.
const HOLD_MS = 5000;
const FADE_MS = 1200;

export function HeroSlideshow({ className = "" }: { className?: string }) {
  const { tier } = useMotion();
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(0);
  // How many frames have been asked for so far: the current one plus the next.
  const [loaded, setLoaded] = useState(1);

  // Leave the connection to the page itself first, then fetch the next frame.
  useEffect(() => {
    if (tier === "off") return;
    const id = setTimeout(() => setReady(true), 2500);
    return () => clearTimeout(id);
  }, [tier]);

  // Advance to the next photo on an interval once the stack is mounted.
  useEffect(() => {
    if (!ready || tier === "off") return;
    const id = setInterval(() => {
      if (document.hidden) return;
      setActive((i) => (i + 1) % COUNT);
      setLoaded((n) => Math.min(COUNT, n + 1));
    }, HOLD_MS);
    return () => clearInterval(id);
  }, [ready, tier]);

  // Reduced motion / save-data, the SSR pass, and the pre-idle window all get
  // the first still only — so first paint never waits on the full set.
  if (tier === "off" || !ready) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        srcSet={srcSetFor(IMAGES[0])}
        sizes={SIZES}
        src={IMAGES[0]}
        alt=""
        aria-hidden
        className={`h-full w-full object-cover ${className}`}
        fetchPriority="high"
      />
    );
  }

  return (
    <div aria-hidden className="relative h-full w-full">
      {IMAGES.slice(0, loaded + 1).map((src, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={src}
          srcSet={srcSetFor(src)}
          sizes={SIZES}
          src={src}
          alt=""
          className={`absolute inset-0 h-full w-full object-cover transition-opacity ease-in-out ${className}`}
          style={{ opacity: i === active ? 1 : 0, transitionDuration: `${FADE_MS}ms` }}
          fetchPriority={i === 0 ? "high" : "low"}
        />
      ))}
    </div>
  );
}
