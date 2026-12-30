import type { Currency, ListingIntent, Property, PropertyType } from "./types";
import { getAllProperties } from "./data/properties";
import { convertBetween, daysOnMarket } from "./format";
import { INTENT_LABEL, TYPE_LABEL } from "./labels";
import { isExactPlace, parseQuery, queryMatcher, type ParsedQuery } from "./searchQuery";

export type SortKey = "relevance" | "priceAsc" | "priceDesc" | "newest";

export interface SearchFilters {
  q?: string;
  intent?: ListingIntent | "all";
  type?: PropertyType | "all";
  country?: string;
  county?: string;
  area?: string;
  minPrice?: number;
  maxPrice?: number;
  /** Currency the min/max price bounds are expressed in (listings are compared in a common base). */
  priceCurrency?: Currency;
  beds?: number; // minimum
  verifiedOnly?: boolean;
  reducedOnly?: boolean;
  hasMedia?: boolean; // video or 3D
  lifestyle?: string[]; // accessibility / lifestyle filters
  sort?: SortKey;
}

/** Parse URLSearchParams (or a plain record) into typed filters. */
export function parseFilters(
  sp: Record<string, string | string[] | undefined>,
): SearchFilters {
  const one = (v: string | string[] | undefined) =>
    Array.isArray(v) ? v[0] : v;
  const num = (v: string | string[] | undefined) => {
    const s = one(v);
    const n = s ? Number(s) : NaN;
    return Number.isFinite(n) ? n : undefined;
  };
  return {
    q: one(sp.q) || undefined,
    intent: (one(sp.intent) as SearchFilters["intent"]) || "all",
    type: (one(sp.type) as SearchFilters["type"]) || "all",
    country: one(sp.country) || undefined,
    county: one(sp.county) || undefined,
    area: one(sp.area) || undefined,
    minPrice: num(sp.minPrice),
    maxPrice: num(sp.maxPrice),
    priceCurrency: (one(sp.priceCur) as Currency) || "KES",
    beds: num(sp.beds),
    verifiedOnly: one(sp.verified) === "1",
    reducedOnly: one(sp.reduced) === "1",
    hasMedia: one(sp.media) === "1",
    lifestyle: sp.lifestyle
      ? (Array.isArray(sp.lifestyle) ? sp.lifestyle : [sp.lifestyle])
      : undefined,
    sort: (one(sp.sort) as SortKey) || "relevance",
  };
}

/** Cheap relevance score: boost, verification depth, recency. */
function relevanceScore(p: Property): number {
  let s = 0;
  if (p.boostTier === "spotlight") s += 40;
  if (p.boostTier === "featured") s += 25;
  s += p.verified.length * 6;
  s += Math.max(0, 30 - daysOnMarket(p.listedOn)) * 0.5;
  return s;
}

export function searchProperties(
  filters: SearchFilters,
  source: Property[] = getAllProperties(),
  parsed: ParsedQuery | undefined = filters.q ? parseQuery(filters.q) : undefined,
): Property[] {
  const matchesQuery = parsed ? queryMatcher(parsed, source) : () => true;
  const placeBonus = (p: Property) => (parsed && isExactPlace(p, parsed) ? 100 : 0);
  let list = source.filter((p) => {
    if (!matchesQuery(p)) return false;
    if (filters.intent && filters.intent !== "all" && p.intent !== filters.intent)
      return false;
    if (filters.type && filters.type !== "all" && p.type !== filters.type)
      return false;
    if (filters.country && p.country !== filters.country) return false;
    if (filters.county && p.county !== filters.county) return false;
    if (filters.area && p.area !== filters.area) return false;
    // Prices are stored per-listing in local currency; compare in a common base (KES).
    if (filters.minPrice != null || filters.maxPrice != null) {
      const pc = filters.priceCurrency ?? "KES";
      const priceKes = convertBetween(p.price, p.currency, "KES");
      if (filters.minPrice != null && priceKes < convertBetween(filters.minPrice, pc, "KES"))
        return false;
      if (filters.maxPrice != null && priceKes > convertBetween(filters.maxPrice, pc, "KES"))
        return false;
    }
    if (filters.beds != null && (p.beds ?? 0) < filters.beds) return false;
    if (filters.verifiedOnly && !p.verified.some((v) => v.kind === "listing"))
      return false;
    if (filters.reducedOnly && !p.previousPrice) return false;
    if (filters.hasMedia && !(p.hasVideo || p.has3dTour)) return false;
    if (
      filters.lifestyle?.length &&
      !filters.lifestyle.every((l) => p.lifestyle.includes(l))
    )
      return false;
    return true;
  });

  const sort = filters.sort ?? "relevance";
  list = [...list].sort((a, b) => {
    switch (sort) {
      case "priceAsc":
        return convertBetween(a.price, a.currency, "KES") - convertBetween(b.price, b.currency, "KES");
      case "priceDesc":
        return convertBetween(b.price, b.currency, "KES") - convertBetween(a.price, a.currency, "KES");
      case "newest":
        return daysOnMarket(a.listedOn) - daysOnMarket(b.listedOn);
      default:
        return relevanceScore(b) + placeBonus(b) - relevanceScore(a) - placeBonus(a);
    }
  });

  return list;
}

export interface CountryOption {
  country: string;
  counties: { county: string; areas: string[] }[];
}

/** Country → city → area cascade for the location filter, across East African markets. */
export function locationOptions(
  source: Property[] = getAllProperties(),
  /** The active filter, so a place with no listings yet still shows as selected. */
  current: Pick<SearchFilters, "country" | "county" | "area"> = {},
): CountryOption[] {
  const map = new Map<string, Map<string, Set<string>>>();
  const places: { country: string; county: string; area: string }[] = [...source];
  if (current.country && current.county)
    places.push({ country: current.country, county: current.county, area: current.area ?? "" });
  for (const p of places) {
    if (!map.has(p.country)) map.set(p.country, new Map());
    const cities = map.get(p.country)!;
    if (!cities.has(p.county)) cities.set(p.county, new Set());
    if (p.area) cities.get(p.county)!.add(p.area);
  }
  return [...map.entries()]
    .map(([country, cities]) => ({
      country,
      counties: [...cities.entries()]
        .map(([county, areas]) => ({ county, areas: [...areas].sort() }))
        .sort((a, b) => a.county.localeCompare(b.county)),
    }))
    .sort((a, b) => a.country.localeCompare(b.country));
}

export const LIFESTYLE_FILTERS = [
  "Family friendly",
  "Pet friendly",
  "Backup water",
  "Backup power",
  "Ground floor",
];

// ── When a search finds nothing ──────────────────────────────────────────────

const PLURAL: Record<PropertyType, string> = {
  apartment: "Apartments",
  house: "Houses",
  townhouse: "Townhouses",
  land: "Land and plots",
  commercial: "Commercial property",
  off_plan: "Off-plan homes",
  venue: "Event venues",
};

/** Plain-English name for the active filters, such as "Apartments to rent in Kilimani". */
export function describeFilters(f: SearchFilters): string | null {
  const type = f.type && f.type !== "all" && f.type in TYPE_LABEL ? f.type : undefined;
  const intent = f.intent && f.intent !== "all" && f.intent in INTENT_LABEL ? f.intent : undefined;
  const place = [f.area, f.county !== f.area ? f.county : undefined].filter(Boolean).join(", ") || f.country;
  if (!type && !intent && !place) return null;
  let name = type ? PLURAL[type] : intent === "short_let" ? "Short-lets" : "Property";
  if (intent === "sale") name += " for sale";
  if (intent === "rent") name += " to rent";
  if (intent === "short_let" && type && type !== "venue") name += " for short stays";
  return place ? `${name} in ${place}` : name;
}

/** Nothing but a category or a place is chosen, so an empty page means "none yet". */
export function isCategoryOnly(f: SearchFilters): boolean {
  return (
    describeFilters(f) !== null &&
    !f.q && f.minPrice == null && f.maxPrice == null && f.beds == null &&
    !f.verifiedOnly && !f.reducedOnly && !f.hasMedia && !f.lifestyle?.length
  );
}

/** Relax a search one step at a time, keeping the place longest, until something fits. */
export function closestMatches(
  filters: SearchFilters,
  source: Property[],
  limit = 3,
): Property[] {
  const f: SearchFilters = { ...filters };
  const q: ParsedQuery | undefined = filters.q ? parseQuery(filters.q) : undefined;
  const steps: (() => void)[] = [
    () => { f.lifestyle = undefined; f.hasMedia = f.reducedOnly = f.verifiedOnly = false; },
    () => { f.minPrice = f.maxPrice = undefined; },
    () => { f.beds = undefined; if (q) q.beds = undefined; },
    () => { f.type = "all"; if (q) q.kinds = []; },
    () => { f.intent = "all"; if (q) q.intent = undefined; },
    () => { f.area = undefined; },
    () => {
      if (q && !q.near && q.terms.length) { q.near = q.terms.join(" "); q.terms = []; }
    },
    () => { f.county = undefined; },
  ];
  for (const step of steps) {
    step();
    const found = searchProperties(f, source, q);
    if (found.length) return found.slice(0, limit);
  }
  return [];
}

export interface RelaxOption {
  label: string;
  /** URL parameters to drop. */
  drop: string[];
  count: number;
}

/** Single filters whose removal would bring results back. */
export function relaxOptions(f: SearchFilters, source: Property[]): RelaxOption[] {
  const options: { label: string; drop: string[]; without: Partial<SearchFilters>; active: boolean }[] = [
    { label: `“${f.q}”`, drop: ["q"], without: { q: undefined }, active: Boolean(f.q) },
    { label: f.intent && f.intent !== "all" ? INTENT_LABEL[f.intent] : "", drop: ["intent"], without: { intent: "all" }, active: Boolean(f.intent && f.intent !== "all") },
    { label: f.type && f.type !== "all" ? TYPE_LABEL[f.type] : "", drop: ["type"], without: { type: "all" }, active: Boolean(f.type && f.type !== "all") },
    { label: f.area ?? "", drop: ["area"], without: { area: undefined }, active: Boolean(f.area) },
    { label: f.county ?? "", drop: ["county", "area"], without: { county: undefined, area: undefined }, active: Boolean(f.county) },
    { label: "Price range", drop: ["minPrice", "maxPrice", "priceCur"], without: { minPrice: undefined, maxPrice: undefined }, active: f.minPrice != null || f.maxPrice != null },
    { label: `${f.beds}+ bedrooms`, drop: ["beds"], without: { beds: undefined }, active: f.beds != null },
    { label: "Verified only", drop: ["verified"], without: { verifiedOnly: false }, active: Boolean(f.verifiedOnly) },
    { label: "Price reduced", drop: ["reduced"], without: { reducedOnly: false }, active: Boolean(f.reducedOnly) },
    { label: "Video or 3D tour", drop: ["media"], without: { hasMedia: false }, active: Boolean(f.hasMedia) },
    { label: "Lifestyle", drop: ["lifestyle"], without: { lifestyle: undefined }, active: Boolean(f.lifestyle?.length) },
  ];
  return options
    .filter((o) => o.active && o.label)
    .map(({ label, drop, without }) => ({ label, drop, count: searchProperties({ ...f, ...without }, source).length }))
    .filter((o) => o.count > 0);
}

/** Categories worth offering when one is empty: only those with listings. */
export function relatedCategories(f: SearchFilters, source: Property[]): { label: string; href: string; count: number }[] {
  const near: Partial<Record<PropertyType, PropertyType[]>> = {
    commercial: ["land", "venue", "off_plan"],
    land: ["commercial", "off_plan", "house"],
    off_plan: ["house", "apartment", "townhouse"],
    venue: ["commercial", "apartment"],
  };
  const all = Object.keys(PLURAL) as PropertyType[];
  const first = (f.type && f.type !== "all" && near[f.type]) || [];
  return [...new Set([...first, ...all])]
    .filter((t) => t !== f.type)
    .map((t) => ({ label: PLURAL[t], href: `/search?type=${t}`, count: source.filter((p) => p.type === t).length }))
    .filter((c) => c.count > 0)
    .slice(0, 4);
}

/** Example searches for the search box. Each one is run first, so it always finds something. */
export function suggestedSearches(
  source: Property[],
  intent: SearchFilters["intent"] = "all",
  limit = 2,
): string[] {
  const homes = source.filter((p) => p.beds != null && p.beds > 0 && p.type !== "land");
  const candidates = [
    ...homes.map((p) => `${p.beds} bed in ${p.area}`),
    "land near Nairobi",
    ...source.map((p) => `${PLURAL[p.type].toLowerCase()} in ${p.county}`),
  ];
  const works = [...new Set(candidates)].filter((q) => searchProperties({ q, intent }, source).length > 0);
  const land = works.find((q) => q.startsWith("land near"));
  const rest = works.filter((q) => q !== land);
  return [rest[0], land, rest[1]].filter((q): q is string => Boolean(q)).slice(0, limit);
}
