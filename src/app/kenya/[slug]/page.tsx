import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GuideCards } from "@/components/seo/GuideCards";
import { JsonLd } from "@/components/seo/JsonLd";
import { PropertyCard } from "@/components/ui/PropertyCard";
import { Chevron } from "@/components/ui/icons";
import { getActiveListings } from "@/lib/data/listings";
import { getGuide } from "@/lib/guides";
import { landingGuides, landingPages, landingSummary } from "@/lib/landing";
import { breadcrumbJsonLd, itemListJsonLd, pageMeta } from "@/lib/seo";

// Built from live listings, which change without a redeploy.
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  const pages = landingPages(await getActiveListings());
  return { pages, page: pages.find((p) => p.slug === slug) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = await load((await params).slug);
  if (!page) return { title: "Page not found" };
  return pageMeta({
    title: page.heading,
    description: `${page.heading}, Kenya. ${landingSummary(page)}`,
    path: `/kenya/${page.slug}`,
  });
}

export default async function LandingPage({ params }: Props) {
  const { pages, page } = await load((await params).slug);
  if (!page) notFound();
  const others = pages.filter((p) => p !== page && (p.type === page.type || p.place === page.place)).slice(0, 8);
  const guides = landingGuides(page).map(getGuide).filter((g) => g !== undefined);

  return (
    <div className="container-page py-8">
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: page.heading, path: `/kenya/${page.slug}` }])} />
      <JsonLd data={itemListJsonLd(page.heading, page.listings)} />
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-ink-soft">
        <Link href="/" className="hover:text-accent">Home</Link>
        <Chevron className="h-3.5 w-3.5 -rotate-90" />
        <span className="text-primary">{page.heading}</span>
      </nav>
      <header className="mb-8 mt-6 max-w-3xl">
        <h1 className="font-serif text-3xl font-semibold text-primary sm:text-4xl">{page.heading}</h1>
        <p className="mt-3 leading-relaxed text-ink-soft">{landingSummary(page)}</p>
      </header>

      <h2 className="sr-only">Listings</h2>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {page.listings.map((p, i) => <PropertyCard key={p.id} property={p} priority={i < 3} />)}
      </div>

      {others.length > 0 && (
        <section className="mt-14">
          <h2 className="font-serif text-2xl font-semibold text-primary">Similar searches</h2>
          <ul className="mt-4 flex flex-wrap gap-2.5">
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={`/kenya/${o.slug}`} className="inline-block rounded-full border border-line-strong bg-surface-raised px-4 py-2 text-sm text-primary hover:border-accent hover:text-accent">{o.heading}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {guides.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-6 font-serif text-2xl font-semibold text-primary">Before you buy</h2>
          <GuideCards guides={guides} />
        </section>
      )}
    </div>
  );
}
