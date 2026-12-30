"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, SplitText } from "./gsap";
import { useMotion } from "./MotionProvider";

type Props = {
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  children: React.ReactNode;
};

/**
 * Cinematic line-mask reveal for headings. The heading is plain, visible text
 * until it scrolls into view. Only then is it split into lines that rise into
 * place, and the split is undone when they land. A heading already on screen
 * when the page loads is left alone.
 */
export function SplitHeading({ as: Tag = "h2", className, children }: Props) {
  const ref = useRef<HTMLHeadingElement & HTMLParagraphElement>(null);
  const { tier } = useMotion();

  useGSAP(
    (_, contextSafe) => {
      const el = ref.current;
      if (tier !== "full" || !el || !contextSafe) return;
      if (el.getBoundingClientRect().top < window.innerHeight) return;

      let split: SplitText | undefined;
      const reveal = contextSafe(() => {
        split = SplitText.create(el, { type: "lines", mask: "lines" });
        gsap.from(split.lines, {
          yPercent: 110,
          duration: 1.1,
          ease: "power4.out",
          stagger: 0.08,
          onComplete: () => split?.revert(),
        });
      });
      const io = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        reveal();
      });
      io.observe(el);
      return () => {
        io.disconnect();
        split?.revert();
      };
    },
    { scope: ref, dependencies: [tier] },
  );

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
