import Link from "next/link";
import {
  closestMatches,
  describeFilters,
  isCategoryOnly,
  relatedCategories,
  relaxOptions,
  type SearchFilters,
} from "@/lib/search";
import type { Property } from "@/lib/types";
import { PropertyCard } from "@/components/ui/PropertyCard";
import { LaunchState } from "@/components/ui/LaunchState";
import { SubscribeForm } from "@/components/layout/SubscribeForm";
import { SaveSearch } from "@/components/search/SaveSearch";
import { Search as SearchIcon, Close } from "@/components/ui/icons";

const chip =
  "inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface-raised px-4 py-2 text-sm font-medium text-primary transition-colors hover:border-accent hover:text-accent";

/** What the search page shows instead of an empty grid. */
export function NoResults({
  filters,
  source,
  hrefWithout,
}: {
  filters: SearchFilters;
  source: Property[];
  /** The current search URL with some parameters removed. */
  hrefWithout: (drop: string[]) => string;
}) {
  const category = isCategoryOnly(filters) ? describeFilters(filters) : null;
  if (source.length === 0) return <LaunchState category={category} />;

  const relax = category ? [] : relaxOptions(filters, source);
  const closest = closestMatches(filters, source);
  const related = category ? relatedCategories(filters, source) : [];

  return (
    <div>
      <div className="rounded-2xl border border-dashed border-line-strong bg-surface-raised px-6 py-12 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-accent-soft text-accent">
          <SearchIcon className="h-7 w-7" />
        </span>
        <h2 className="mt-5 font-serif text-xl text-primary">
          {category ? `${category}: none listed yet` : "No exact matches"}
        </h2>

        {category ? (
          <>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-soft">
              Leave your email and we&apos;ll tell you about new listings.
            </p>
            <div className="mx-auto mt-5 max-w-md text-left">
              <SubscribeForm source={`empty: ${category}`.slice(0, 40)} tone="light" cta="Notify me" />
            </div>
            {related.length > 0 && (
              <div className="mt-7">
                <p className="text-sm font-semibold text-primary">Available now</p>
                <div className="mt-3 flex flex-wrap justify-center gap-2">
                  {related.map((c) => (
                    <Link key={c.href} href={c.href} className={chip}>
                      {c.label} <span className="figure text-xs text-ink-soft">({c.count})</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            {relax.length > 0 && (
              <>
                <p className="mt-2 text-sm text-ink-soft">Remove one of these to see more:</p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {relax.map((o) => (
                    <Link
                      key={o.drop[0]}
                      href={hrefWithout(o.drop)}
                      className={chip}
                      aria-label={`Remove ${o.label} (${o.count} results)`}
                    >
                      <Close className="h-3.5 w-3.5" />
                      {o.label} <span className="figure text-xs text-ink-soft">({o.count})</span>
                    </Link>
                  ))}
                </div>
              </>
            )}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
              <SaveSearch label="Save this search" />
              <Link href="/search" className={chip}>
                Clear everything
              </Link>
            </div>
          </>
        )}
      </div>

      {closest.length > 0 && (
        <section className="mt-10">
          <h2 className="font-serif text-xl font-semibold text-primary">Closest matches</h2>
          <div className="mt-4 grid gap-6 sm:grid-cols-2 xl:grid-cols-3" data-animate-group>
            {closest.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
