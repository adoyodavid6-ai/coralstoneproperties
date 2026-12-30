/** A listing goes live with at least this many photos. Also enforced in the database. */
export const MIN_PHOTOS = 5;
export const MAX_PHOTOS = 20;

/** Where submitted photos wait for review (private), and where live ones are served from. */
export const SUBMITTED_BUCKET = "listing-submissions";
export const LIVE_BUCKET = "listing-photos";

export type SubmittedPhoto = { path: string; alt: string };

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const PATH = new RegExp(`^${UUID}/${UUID}\\.jpg$`);
export const isUuid = (v: string) => new RegExp(`^${UUID}$`).test(v);

/** Keeps only well-formed photo references, in the order the lister chose. */
export function cleanPhotos(value: unknown): SubmittedPhoto[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const out: SubmittedPhoto[] = [];
  for (const item of value) {
    const path = typeof item?.path === "string" ? item.path : "";
    if (!PATH.test(path) || seen.has(path)) continue;
    seen.add(path);
    out.push({ path, alt: String(item.alt ?? "").trim().slice(0, 160) });
  }
  return out.slice(0, MAX_PHOTOS);
}

/** Moves one item, for ordering photos. Out-of-range moves change nothing. */
export function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length || from === to) return list;
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}
