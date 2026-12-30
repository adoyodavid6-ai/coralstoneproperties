import { formatNumber } from "./format";
import type { ListingIntent, Property, PropertyType } from "./types";

/**
 * Area pages ("Apartments to rent in Kilimani"), made from live listings. A page
 * exists only while at least three real listings match, so an empty or
 * near-empty page never reaches a search engine and none is ever hand-made.
 */
export const MIN_LANDING_LISTINGS = 3;

export interface Landing {
  slug: string;
  heading: string;
  place: string;
  intent: ListingIntent;
  type: PropertyType;
  listings: Property[];
}

const KIND: Record<PropertyType, string> = {
  apartment: "Apartments",
  house: "Houses",
  townhouse: "Townhouses",
  land: "Land",
  commercial: "Commercial property",
  off_plan: "Off-plan homes",
  venue: "Event venues",
};
const DEAL: Record<ListingIntent, string> = { sale: "for sale", rent: "to rent", short_let: "for short stays" };

const slugify = (s: string) =>
  s.normalize("NFKD").toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function landingPages(listings: Property[]): Landing[] {
  const pages = new Map<string, Landing>();
  for (const p of listings) {
    // The county first: when a county and an area share a name, one page covers both.
    const places = [
      { name: p.county, label: p.county },
      { name: p.area, label: p.area === p.county ? p.area : `${p.area}, ${p.county}` },
    ].filter((x) => x.name);
    for (const { name, label } of places) {
      const what = p.type === "venue" ? "Event venues" : `${KIND[p.type]} ${DEAL[p.intent]}`;
      const slug = slugify(`${what} in ${name}`);
      const page = pages.get(slug);
      if (!page) {
        pages.set(slug, { slug, heading: `${what} in ${label}`, place: name, intent: p.intent, type: p.type, listings: [p] });
      } else if (!page.listings.includes(p)) {
        page.listings.push(p);
      }
    }
  }
  const enough = [...pages.values()].filter((x) => x.listings.length >= MIN_LANDING_LISTINGS);
  // When an area holds every match in its county, both pages would be the same: keep the area.
  const same = (a: Landing, b: Landing) =>
    a.type === b.type && a.intent === b.intent && a.listings.length === b.listings.length &&
    a.listings.every((l) => b.listings.includes(l));
  return enough.filter((a) => a.heading.includes(",") || !enough.some((b) => b !== a && b.heading.includes(",") && same(a, b)));
}

/** Facts about the matching listings, in words. Nothing here is an estimate. */
export function landingSummary({ listings, type }: Landing): string {
  const n = listings.length;
  const parts = [`${n} listings, each reviewed by our team before it went live.`];
  const [first] = listings;
  if (listings.every((l) => l.currency === first.currency && l.pricePeriod === first.pricePeriod)) {
    const prices = listings.map((l) => l.price);
    const [low, high] = [Math.min(...prices), Math.max(...prices)];
    const unit = first.pricePeriod === "total" ? "" : ` a ${first.pricePeriod}`;
    const cur = first.currency === "KES" ? "KSh" : first.currency;
    parts.push(low === high ? `Asking price: ${cur} ${formatNumber(low)}${unit}.` : `Asking prices run from ${cur} ${formatNumber(low)} to ${cur} ${formatNumber(high)}${unit}.`);
  }
  const beds = listings.map((l) => l.beds).filter((b): b is number => b != null && b > 0);
  if (type !== "land" && beds.length === n) {
    const [low, high] = [Math.min(...beds), Math.max(...beds)];
    parts.push(low === high ? `All have ${low} bedroom${low === 1 ? "" : "s"}.` : `Sizes run from ${low} to ${high} bedrooms.`);
  }
  return parts.join(" ");
}

/** Which guides help someone looking at this kind of property. */
export function landingGuides({ intent, type }: Landing): string[] {
  if (type === "off_plan" && intent === "sale")
    return ["buying-off-plan-property-in-kenya", "title-deed-search-kenya", "cost-of-buying-property-in-kenya"];
  return intent === "sale"
    ? ["how-to-buy-property-in-kenya", "title-deed-search-kenya", "cost-of-buying-property-in-kenya"]
    : [];
}
