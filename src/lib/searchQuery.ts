import type { ListingIntent, Property, PropertyType } from "./types";

/**
 * Turns what someone types ("3 bed in Kilimani", "land near Nairobi") into
 * something we can match, and matches listings against it.
 */
export interface ParsedQuery {
  beds?: number;
  /** "3+ bed": at least this many. */
  bedsOrMore?: boolean;
  intent?: ListingIntent;
  /** Property kinds. A listing also matches if the word itself is in its text. */
  kinds: { word: string; types: PropertyType[] }[];
  /** The place after "near". */
  near?: string;
  /** Everything else: areas, estates, amenities. Every one must match. */
  terms: string[];
}

/** Counties people mean by "near Nairobi", with the towns that point to them. */
export const NAIROBI_METRO = ["Nairobi", "Kiambu", "Machakos", "Kajiado"];
const METRO_TOWNS = [
  "karen", "langata", "westlands", "kilimani", "lavington", "kileleshwa", "parklands", "runda",
  "thika", "ruiru", "juja", "kikuyu", "limuru", "ruaka",
  "syokimau", "mlolongo", "athi river",
  "ngong", "rongai", "kitengela", "kiserian",
];

const KINDS: { match: RegExp; types: PropertyType[] }[] = [
  { match: /^(apartment|flat)s?$/, types: ["apartment"] },
  { match: /^(house|villa|bungalow|maisonette|mansion|nyumba)s?$/, types: ["house", "townhouse"] },
  { match: /^townhouses?$/, types: ["townhouse"] },
  { match: /^homes?$/, types: ["apartment", "house", "townhouse", "off_plan"] },
  { match: /^(land|plot|acre|ardhi|kiwanja|shamba)s?$/, types: ["land"] },
  { match: /^(commercial|office|shop|retail|warehouse|godown|showroom)s?$/, types: ["commercial"] },
  { match: /^offplan$/, types: ["off_plan"] },
  { match: /^(venue|event)s?$/, types: ["venue"] },
];

const STOP = new Set(
  "a an the in at on of for to with and or me my i near around within by from property properties listing listings find show na katika ya kwa".split(" "),
);
const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six"];

const words = (s: string) => s.toLowerCase().split(/[^\p{L}\p{N}½¼¾+']+/u).filter(Boolean);
const singular = (w: string) => (w.length > 3 ? w.replace(/s$/, "") : w);

export function parseQuery(q: string): ParsedQuery {
  const out: ParsedQuery = { kinds: [], terms: [] };
  let text = ` ${q.toLowerCase().replace(/[“”"’,.]/g, " ").replace(/\s+/g, " ").trim()} `;

  const take = (re: RegExp): RegExpMatchArray | null => {
    const m = text.match(re);
    if (m) text = text.replace(re, " ");
    return m;
  };

  text = text.replace(/\boff[\s-]plan\b/g, "offplan");
  NUMBER_WORDS.forEach((w, i) => {
    text = text.replace(new RegExp(`\\b${w}(?=[\\s-]*(bed|br\\b))`), String(i));
  });

  const beds = take(/(\d+)\s*(\+)?[\s-]*(?:bed(?:room)?s?(?:ed)?|br|bdrm)\b/) ?? take(/\bvyumba\s+(\d+)(\+)?/);
  if (beds) {
    out.beds = Number(beds[1]);
    out.bedsOrMore = Boolean(beds[2]);
  } else if (take(/\b(studio|bedsitter)s?\b/)) {
    out.beds = 0;
  }

  if (take(/\b(short[\s-]?(let|stay)s?|airbnb)\b/)) out.intent = "short_let";
  else if (take(/\b((to|for) (rent|let)|rentals?|rent|kukodisha|kodisha)\b/)) out.intent = "rent";
  else if (take(/\b((for|on) sale|to buy|buy|kununua|nunua)\b/)) out.intent = "sale";

  const near = take(/\b(?:near(?:by)?|around|close to|karibu na)\s+(.+)$/);
  if (near) {
    const place = words(near[1]).filter((w) => !STOP.has(w)).join(" ");
    if (place) out.near = place;
  }

  for (const w of words(text)) {
    if (STOP.has(w)) continue;
    const kind = KINDS.find((k) => k.match.test(w));
    if (kind) out.kinds.push({ word: singular(w), types: kind.types });
    else out.terms.push(w);
  }
  return out;
}

const listingWords = (p: Property) =>
  words(
    [p.title, p.area, p.county, p.country, p.estate ?? "", p.type.replace("_", ""), ...p.amenities, ...p.lifestyle].join(" "),
  );

/** Whole-word match, or the start of a word once three letters are typed. */
const hasWord = (hay: string[], w: string) =>
  hay.some((h) => h === w || (w.length >= 3 && h.startsWith(w)));

const inPlace = (p: Property, place: string) => {
  const hay = words([p.area, p.county, p.country, p.estate ?? ""].join(" "));
  return words(place).every((w) => hasWord(hay, w));
};

/** Counties that count as near a place, or none if we don't know the place. */
export function countiesNear(place: string, source: Property[]): string[] {
  const known = [
    ...NAIROBI_METRO.filter((c) => c.toLowerCase() === place),
    ...source.filter((p) => inPlace(p, place)).map((p) => p.county),
  ];
  const metro = METRO_TOWNS.includes(place) || known.some((c) => NAIROBI_METRO.includes(c));
  return [...new Set([...(metro ? NAIROBI_METRO : []), ...known])];
}

export function queryMatcher(parsed: ParsedQuery, source: Property[]): (p: Property) => boolean {
  const near = parsed.near ? countiesNear(parsed.near, source) : [];
  return (p) => {
    if (parsed.beds != null) {
      if (p.beds == null || p.type === "land") return false;
      if (parsed.bedsOrMore ? p.beds < parsed.beds : p.beds !== parsed.beds) return false;
    }
    if (parsed.intent && p.intent !== parsed.intent) return false;
    const hay = listingWords(p);
    if (!parsed.kinds.every((k) => k.types.includes(p.type) || hasWord(hay, k.word))) return false;
    if (parsed.near && !near.includes(p.county) && !inPlace(p, parsed.near)) return false;
    return parsed.terms.every((t) => hasWord(hay, t));
  };
}

/** True when the listing is in the named place itself, not just nearby. */
export const isExactPlace = (p: Property, parsed: ParsedQuery) =>
  Boolean(parsed.near && inPlace(p, parsed.near));
