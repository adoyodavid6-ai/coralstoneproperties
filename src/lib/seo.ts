import type { Metadata } from "next";
import { INTENT_LABEL, TYPE_LABEL } from "@/lib/labels";
import { LEGAL } from "@/lib/legal";
import { listingPhotos } from "@/lib/media";
import { SITE_URL } from "@/lib/site";
import type { Guide } from "@/lib/guides";
import type { ListingIntent, Property, PropertyType } from "@/lib/types";

export const SITE_NAME = "CoralStones Properties";

/** The branded share image, used wherever a page has no photo of its own. */
export const SHARE_IMAGE = {
  url: "/opengraph-image.jpg",
  width: 1200,
  height: 630,
  alt: "CoralStones Properties: property for sale and rent in Kenya",
};

/**
 * Metadata for one indexable page. The canonical URL and the share title always
 * match the page, so a link pasted into WhatsApp names what it opens. Pass the
 * title without the brand; the layout adds it once.
 */
export function pageMeta({
  title,
  description,
  path,
  image = SHARE_IMAGE,
}: {
  title: string;
  description: string;
  path: string;
  image?: typeof SHARE_IMAGE;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      type: "website",
      siteName: SITE_NAME,
      locale: "en_KE",
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

/** Pages for one visitor (saved homes, account). Never indexed. */
export function privateMeta(title: string): Metadata {
  return { title, robots: { index: false, follow: false } };
}

const INTENTS = Object.keys(INTENT_LABEL) as ListingIntent[];
const TYPES = Object.keys(TYPE_LABEL) as PropertyType[];

/**
 * Which search URLs may be indexed. Only the plain page and the category pages
 * (one intent, one property type, or both) qualify, each page number with its
 * own canonical. Anything narrower, such as a price or a typed search, would
 * give search engines endless near-copies, so it returns null (noindex).
 */
export function searchCanonical(sp: Record<string, string | string[] | undefined>): string | null {
  const used = Object.entries(sp).filter(([, v]) => v !== undefined && v !== "");
  const out = new URLSearchParams();
  for (const key of ["intent", "type", "page"]) {
    const value = used.find(([k]) => k === key)?.[1];
    if (value === undefined) continue;
    if (typeof value !== "string") return null;
    if (key === "intent" && !INTENTS.includes(value as ListingIntent)) return null;
    if (key === "type" && !TYPES.includes(value as PropertyType)) return null;
    if (key === "page") {
      if (!/^[1-9]\d*$/.test(value)) return null;
      if (value === "1") continue;
    }
    out.set(key, value);
  }
  if (used.some(([k]) => !["intent", "type", "page"].includes(k))) return null;
  const qs = out.toString();
  return qs ? `/search?${qs}` : "/search";
}

// ── Structured data ──────────────────────────────────────────────────────────

/** `profiles` are the confirmed social pages, which tie them to this site. */
export function organizationJsonLd(profiles: string[] = []) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/icon.svg`,
    email: "info@coralstonesproperties.co.ke",
    areaServed: { "@type": "Country", name: "Kenya" },
    ...(profiles.length ? { sameAs: profiles } : {}),
    ...(LEGAL.phone ? { telephone: LEGAL.phone } : {}),
    ...(LEGAL.address
      ? { address: { "@type": "PostalAddress", streetAddress: LEGAL.address, addressCountry: "KE" } }
      : {}),
  };
}

/** Names the site in search results. Home page only. */
export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    alternateName: "CoralStones",
    url: `${SITE_URL}/`,
    inLanguage: "en-KE",
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}

export function articleJsonLd(g: Guide) {
  const url = `${SITE_URL}/guides/${g.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: g.title,
    description: g.description,
    url,
    mainEntityOfPage: url,
    image: `${SITE_URL}${SHARE_IMAGE.url}`,
    datePublished: g.published,
    dateModified: g.updated,
    inLanguage: "en-KE",
    author: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: SITE_NAME, url: SITE_URL },
    publisher: { "@id": `${SITE_URL}/#organization` },
    citation: g.sources.map((s) => s.url),
  };
}

export function itemListJsonLd(name: string, listings: Property[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    itemListElement: listings.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: p.title,
      url: `${SITE_URL}/property/${p.slug}`,
    })),
  };
}

export function breadcrumbJsonLd(items: { name: string; path?: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      ...(item.path ? { item: `${SITE_URL}${item.path === "/" ? "" : item.path}` } : {}),
    })),
  };
}

const PLACE_TYPE: Partial<Record<PropertyType, string>> = {
  apartment: "Apartment",
  house: "SingleFamilyResidence",
  townhouse: "House",
  venue: "EventVenue",
};
/** UN/CEFACT codes for how often a price is charged. */
const PERIOD_UNIT = { month: "MON", night: "DAY", day: "DAY" } as const;
const SIZE_UNIT = { sqm: "MTK", sqft: "FTK", acres: "ACR" } as const;

export function listingJsonLd(p: Property) {
  const url = `${SITE_URL}/property/${p.slug}`;
  const photos = listingPhotos(p);
  const home = p.type === "apartment" || p.type === "house" || p.type === "townhouse";
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: p.title,
    description: p.description,
    url,
    datePosted: p.listedOn,
    ...(photos.length ? { image: photos.map((x) => x.src) } : {}),
    provider: { "@id": `${SITE_URL}/#organization` },
    about: {
      "@type": PLACE_TYPE[p.type] ?? "Place",
      name: p.title,
      address: {
        "@type": "PostalAddress",
        addressLocality: p.area,
        addressRegion: p.county,
        addressCountry: p.country,
      },
      ...(home && p.beds != null ? { numberOfBedrooms: p.beds } : {}),
      ...(home && p.baths != null ? { numberOfBathroomsTotal: p.baths } : {}),
      ...(home && p.size != null && p.sizeUnit
        ? { floorSize: { "@type": "QuantitativeValue", value: p.size, unitCode: SIZE_UNIT[p.sizeUnit] } }
        : {}),
      ...(p.type === "venue" && p.capacity ? { maximumAttendeeCapacity: p.capacity } : {}),
    },
    offers: {
      "@type": "Offer",
      url,
      price: p.price,
      priceCurrency: p.currency,
      availability: "https://schema.org/InStock",
      businessFunction:
        p.intent === "sale"
          ? "http://purl.org/goodrelations/v1#Sell"
          : "http://purl.org/goodrelations/v1#LeaseOut",
      ...(p.pricePeriod !== "total"
        ? {
            priceSpecification: {
              "@type": "UnitPriceSpecification",
              price: p.price,
              priceCurrency: p.currency,
              unitCode: PERIOD_UNIT[p.pricePeriod],
            },
          }
        : {}),
    },
  };
}
