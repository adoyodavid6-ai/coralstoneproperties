import type { Property } from "@/lib/types";

/**
 * True for a photo we may show as the real property or person. The bundled
 * samples point at stock photos, which must never stand in for a real listing,
 * so they get the branded placeholder instead.
 */
export function isRealPhoto(src: string | null | undefined): src is string {
  return !!src && !src.startsWith("https://images.unsplash.com/");
}

/** A listing's own photos, each with alt text. */
export function listingPhotos(
  p: Pick<Property, "title" | "images" | "imageAlts">,
): { src: string; alt: string }[] {
  return p.images
    .map((src, i) => ({ src, alt: p.imageAlts?.[i]?.trim() || `${p.title}, photo ${i + 1}` }))
    .filter((photo) => isRealPhoto(photo.src));
}

/**
 * Master switch for the demo inventory (seed listings + fictional agents).
 *
 * While `false`, the public site carries NO demo listings — search, home,
 * showcase, sitemap and property pages are empty until real client
 * submissions are published. The seed data stays dormant in
 * `src/lib/data/` so a demo can be restored instantly for development.
 */
export const SHOW_DEMO_LISTINGS = false;
