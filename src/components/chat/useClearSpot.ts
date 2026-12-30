import { useEffect, useState, type RefObject } from "react";

const CONTROLS = "a[href], button, input, select, textarea, [role=button], [role=tab]";
/** How far above its corner the launcher may move, in px. */
const LIFTS = [0, 72, 144, 216];

/** True when the button's box would cover a meaningful part of a page control. */
function covers(box: DOMRect, lift: number, self: Element): boolean {
  const top = box.top - lift;
  const bottom = box.bottom - lift;
  const seen = new Set<Element>();
  for (let i = 0; i <= 4; i++) {
    for (let j = 0; j <= 4; j++) {
      const x = box.left + (box.width * i) / 4;
      const y = top + (box.height * j) / 4;
      for (const el of document.elementsFromPoint(x, y)) {
        const control = el.closest(CONTROLS);
        if (control && !self.contains(control)) seen.add(control);
      }
    }
  }
  for (const control of seen) {
    const r = control.getBoundingClientRect();
    const w = Math.min(r.right, box.right) - Math.max(r.left, box.left);
    const h = Math.min(r.bottom, bottom) - Math.max(r.top, top);
    if (w <= 0 || h <= 0) continue;
    // A whole-card link stays usable with its corner covered; a button doesn't.
    if ((w * h) / (r.width * r.height) > 0.05) return true;
  }
  return false;
}

/**
 * Keeps a fixed corner button off the page's own controls. Returns how far to
 * lift it, or `null` when no nearby spot is clear and it should step aside.
 */
export function useClearSpot(ref: RefObject<HTMLElement | null>, active: boolean): number | null {
  const [lift, setLift] = useState<number | null>(0);

  useEffect(() => {
    if (!active) return;
    let frame = 0;
    const check = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      // offset-based box: ignores the current transform, so a lift never feeds back.
      const box = new DOMRect(el.offsetLeft, el.offsetTop, el.offsetWidth, el.offsetHeight);
      setLift(LIFTS.find((l) => !covers(box, l, el)) ?? null);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    // Content that appears without a scroll: route changes, filters, form steps.
    const seen = new MutationObserver(queue);
    seen.observe(document.body, { childList: true, subtree: true });
    const settle = setTimeout(queue, 800);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settle);
      seen.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [ref, active]);

  return active ? lift : 0;
}
