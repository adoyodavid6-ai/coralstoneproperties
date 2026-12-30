import type { MetadataRoute } from "next";
import { getActiveListings } from "@/lib/data/listings";
import { SITE_URL } from "@/lib/site";

// Reflect current live inventory rather than a build-time snapshot.
export const dynamic = "force-dynamic";

// Public marketing / info pages, in rough priority order. Admin, saved,
// bookings and compare are intentionally excluded — they are utility routes
// with no SEO value.
// `updated` is the day the page's own content last changed. Move it when you
// edit the page: search engines ignore dates that change on every visit.
const STATIC_PATHS: { path: string; priority: number; updated: string }[] = [
  { path: "", priority: 1, updated: "2026-12-30" },
  { path: "/search", priority: 0.9, updated: "2026-12-30" },
  { path: "/projects", priority: 0.8, updated: "2026-12-30" },
  { path: "/pricing", priority: 0.8, updated: "2026-12-30" },
  { path: "/premium-marketing", priority: 0.8, updated: "2026-12-30" },
  { path: "/list", priority: 0.8, updated: "2026-12-30" },
  { path: "/verification", priority: 0.7, updated: "2026-12-30" },
  { path: "/valuation", priority: 0.7, updated: "2026-12-30" },
  { path: "/mortgage", priority: 0.7, updated: "2026-12-30" },
  { path: "/diaspora", priority: 0.7, updated: "2026-12-30" },
  { path: "/sacco", priority: 0.6, updated: "2026-12-30" },
  { path: "/area-guides", priority: 0.6, updated: "2026-12-30" },
  { path: "/conveyancers", priority: 0.6, updated: "2026-12-30" },
  { path: "/about", priority: 0.5, updated: "2026-12-30" },
  { path: "/contact", priority: 0.5, updated: "2026-12-30" },
  { path: "/anti-fraud", priority: 0.5, updated: "2026-12-30" },
  { path: "/report", priority: 0.4, updated: "2026-12-30" },
  { path: "/terms", priority: 0.3, updated: "2026-12-30" },
  { path: "/data-protection", priority: 0.3, updated: "2026-12-30" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = STATIC_PATHS.map(({ path, priority, updated }) => ({
    url: `${SITE_URL}${path}`,
    lastModified: updated,
    changeFrequency: "weekly",
    priority,
  }));

  // Only published listings, which are the only ones the public pages can open.
  const listings: MetadataRoute.Sitemap = (await getActiveListings()).map((p) => ({
    url: `${SITE_URL}/property/${p.slug}`,
    lastModified: p.updatedOn ?? p.listedOn,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...listings];
}
