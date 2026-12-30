import type { Metadata } from "next";
import { pageMeta, websiteJsonLd } from "@/lib/seo";
import { GuideCards } from "@/components/seo/GuideCards";
import { JsonLd } from "@/components/seo/JsonLd";
import { GUIDES } from "@/lib/guides";
import { landingPages } from "@/lib/landing";
import type { ComponentType } from "react";
import Link from "next/link";
import { PropertyCard } from "@/components/ui/PropertyCard";
import { LaunchState } from "@/components/ui/LaunchState";
import { ButtonLink } from "@/components/ui/Button";
import { SplitHeading } from "@/lib/motion/SplitHeading";
import { Magnetic } from "@/lib/motion/Magnetic";
import { getActiveListings, getFeatured, getNewest } from "@/lib/data/listings";
import { Chevron, Calendar, Users, Bed, Star, Area, Cube } from "@/components/ui/icons";
import { HeroSlideshow } from "@/components/home/HeroSlideshow";

// Featured picks come from live inventory. Serve a cached shell and refresh
// every 5 minutes (ISR) rather than rendering per request — the homepage was
// the one slow page (cold render + 2 DB queries on every hit). Newly published
// listings appear within ~5 min instead of instantly, a fine launch trade-off.
export const revalidate = 300;

// The most sought-after ways people search — each links straight into the
// matching /search filter.
const CATEGORIES: {
  name: string;
  tagline: string;
  href: string;
  Icon: ComponentType<{ className?: string }>;
}[] = [
  {
    name: "Short-let apartments",
    tagline: "Airbnb-style stays, booked by the night",
    href: "/search?intent=short_let",
    Icon: Calendar,
  },
  {
    name: "Event venues",
    tagline: "Gardens, halls & rooftops for your day",
    href: "/search?type=venue",
    Icon: Users,
  },
  {
    name: "Apartments",
    tagline: "City flats to buy or rent",
    href: "/search?type=apartment",
    Icon: Bed,
  },
  {
    name: "Houses & villas",
    tagline: "Family homes and gated estates",
    href: "/search?type=house",
    Icon: Star,
  },
  {
    name: "Land & plots",
    tagline: "Residential and commercial plots",
    href: "/search?type=land",
    Icon: Area,
  },
  {
    name: "Off-plan",
    tagline: "New developments at launch prices",
    href: "/search?type=off_plan",
    Icon: Cube,
  },
];

export const metadata: Metadata = {
  ...pageMeta({
    title: "Property for sale and rent in Kenya | CoralStones Properties",
    description:
      "Houses, apartments, land, off-plan homes, short stays and venues in Kenya. Our team reviews every listing before it goes live.",
    path: "/",
  }),
  title: { absolute: "Property for sale and rent in Kenya | CoralStones Properties" },
};

export default async function HomePage() {
  // Fill a 4×4 showcase (16): boosted/featured listings first, then top up with
  // the newest listings so the block reads full.
  const boosted = await getFeatured(16);
  const topUp =
    boosted.length < 16
      ? await getNewest(16 - boosted.length, boosted.map((p) => p.id))
      : [];
  const featured = [...boosted, ...topUp].slice(0, 16);

  const areas = landingPages(await getActiveListings())
    .sort((a, b) => b.listings.length - a.listings.length)
    .slice(0, 12);

  return (
    <>
      <JsonLd data={websiteJsonLd()} />
      {/* Hero — crossfading verified-property photos behind the copy */}
      <section className="relative flex min-h-[72svh] items-center overflow-hidden bg-surface-dark">
        <div aria-hidden className="absolute inset-0">
          <HeroSlideshow />
          {/* Neutral (no blue cast) wash so white copy stays legible over the photos */}
          <div className="absolute inset-0 bg-[rgba(0,0,0,0.45)]" />
          {/* Bottom fade — anchors text legibility; neutral black, no blue tint */}
          <div
            className="absolute inset-x-0 bottom-0 h-1/2"
            style={{
              background:
                "linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 100%)",
            }}
          />
        </div>

        {/* Content */}
        <div className="container-page relative w-full py-24 text-center [text-shadow:0_1px_14px_rgba(0,0,0,0.35)] sm:py-32">
          <p className="eyebrow !text-white" data-animate="fade">
            East Africa&apos;s trust-first property platform
          </p>
          <SplitHeading as="h1" className="mt-5 font-serif text-4xl font-semibold text-white sm:text-5xl lg:text-[3.75rem]">
            Find. Verify. Own.
          </SplitHeading>
          <p
            className="mx-auto mt-5 max-w-md text-[1.05rem] leading-relaxed text-white/80"
            data-animate="fade"
          >
            Property for sale and rent in Kenya. Our team reviews every listing
            before it goes live.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Magnetic>
              <ButtonLink href="/search" variant="coral" size="lg">
                Browse properties
              </ButtonLink>
            </Magnetic>
            <Magnetic>
              <ButtonLink href="/pricing" variant="inverse" size="lg">
                For agents &amp; agencies
              </ButtonLink>
            </Magnetic>
          </div>
          <p
            className="mt-10 text-xs font-medium tracking-[0.2em] text-white uppercase"
            data-animate="fade"
          >
            Kenya now — Uganda, Tanzania &amp; Rwanda coming soon
          </p>
        </div>
      </section>

      {/* Most sought-after — category quick-links into the matching search filter */}
      <section className="border-b border-line bg-surface-raised py-10 sm:py-12">
        <div className="container-page">
          <div className="mb-5 flex items-end justify-between gap-4">
            <p className="eyebrow" data-animate="fade">
              Most sought-after
            </p>
            <Link
              href="/search"
              className="hidden items-center gap-1 whitespace-nowrap text-sm font-semibold text-accent hover:brightness-90 sm:inline-flex"
            >
              Browse all
              <Chevron className="h-4 w-4 -rotate-90" />
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" data-animate-group>
            {CATEGORIES.map((c) => (
              <Link
                key={c.name}
                href={c.href}
                className="group flex items-center justify-between rounded-xl border border-line bg-surface px-5 py-4 transition-all hover:border-accent hover:shadow-card"
              >
                <span className="flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent">
                    <c.Icon className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block font-semibold text-primary transition-colors group-hover:text-accent">
                      {c.name}
                    </span>
                    <span className="mt-0.5 block text-xs text-ink-soft">{c.tagline}</span>
                  </span>
                </span>
                <Chevron className="h-4 w-4 -rotate-90 text-ink-soft transition-all group-hover:translate-x-0.5 group-hover:text-accent" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured picks, or the launch state while inventory is empty */}
      <section className="container-page py-14 sm:py-18">
        {featured.length === 0 ? (
          <LaunchState />
        ) : (
          <>
            <div className="mb-7 flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow" data-animate="fade">
                  Featured
                </p>
                <SplitHeading className="mt-2 font-serif text-3xl font-semibold text-primary sm:text-4xl">
                  Homes reviewed by our team
                </SplitHeading>
              </div>
              <Link
                href="/search"
                className="hidden items-center gap-1 whitespace-nowrap text-sm font-semibold text-accent hover:brightness-90 sm:inline-flex"
              >
                Browse all
                <Chevron className="h-4 w-4 -rotate-90" />
              </Link>
            </div>

            {/* 4 columns on desktop → up to 4 rows of 4 (16 listings) */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4" data-animate-group>
              {featured.map((p, i) => (
                <PropertyCard key={p.id} property={p} priority={i < 4} />
              ))}
            </div>

            <div className="mt-8 text-center sm:hidden">
              <ButtonLink href="/search" variant="outline">
                Browse all properties
              </ButtonLink>
            </div>
          </>
        )}
      </section>

      {/* Area pages, once enough real listings exist to fill them */}
      {areas.length > 0 && (
        <section className="container-page pb-14">
          <h2 className="font-serif text-2xl font-semibold text-primary">Browse by area</h2>
          <ul className="mt-4 flex flex-wrap gap-2.5">
            {areas.map((a) => (
              <li key={a.slug}>
                <Link href={`/kenya/${a.slug}`} className="inline-block rounded-full border border-line-strong bg-surface-raised px-4 py-2 text-sm text-primary hover:border-accent hover:text-accent">{a.heading}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Guides */}
      <section className="container-page pb-14 sm:pb-18">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="font-serif text-2xl font-semibold text-primary sm:text-3xl">Property guides</h2>
          <Link href="/guides" className="whitespace-nowrap text-sm font-semibold text-accent hover:brightness-90">All guides</Link>
        </div>
        <GuideCards guides={GUIDES.slice(0, 6)} />
      </section>

      {/* CTA — compact dark bar */}
      <section className="bg-surface-dark py-10 sm:py-12">
        <div className="container-page flex flex-col items-center gap-5 text-center sm:flex-row sm:justify-between sm:text-left">
          <div>
            <p className="font-semibold text-white">
              Selling or letting? List with CoralStones.
            </p>
            <p className="mt-1 text-sm text-white/75">
              Every listing gets a free review before it goes live.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <ButtonLink href="/list" variant="coral" size="sm">
              List a property
            </ButtonLink>
            <ButtonLink href="/pricing" variant="inverse" size="sm">
              View pricing
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
