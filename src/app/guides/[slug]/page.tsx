import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GuideCards } from "@/components/seo/GuideCards";
import { JsonLd } from "@/components/seo/JsonLd";
import { ButtonLink } from "@/components/ui/Button";
import { Chevron } from "@/components/ui/icons";
import { formatDate } from "@/lib/format";
import { GUIDES, getGuide, type GuideSection } from "@/lib/guides";
import { articleJsonLd, breadcrumbJsonLd, pageMeta } from "@/lib/seo";

export const dynamicParams = false;
export const generateStaticParams = () => GUIDES.map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const guide = getGuide((await params).slug);
  if (!guide) return {};
  return pageMeta({ title: guide.title, description: guide.description, path: `/guides/${guide.slug}` });
}

function Section({ heading, paragraphs, items, ordered, table }: GuideSection) {
  const List = ordered ? "ol" : "ul";
  return (
    <section className="mt-10">
      <h2 className="font-serif text-2xl font-semibold text-primary">{heading}</h2>
      {paragraphs?.map((p) => (
        <p key={p} className="mt-3 leading-relaxed text-ink-soft">{p}</p>
      ))}
      {items && (
        <List className={`mt-4 space-y-2.5 pl-5 leading-relaxed text-ink-soft marker:text-accent ${ordered ? "list-decimal" : "list-disc"}`}>
          {items.map((i) => <li key={i} className="pl-1">{i}</li>)}
        </List>
      )}
      {table && (
        <div className="mt-4 overflow-x-auto rounded-xl border border-line" tabIndex={0} role="region" aria-label={heading}>
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-muted text-primary">
              <tr>{table.head.map((h) => <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>)}</tr>
            </thead>
            <tbody>
              {table.rows.map((row) => (
                <tr key={row[0]} className="border-t border-line align-top">
                  <th scope="row" className="px-4 py-3 font-medium text-primary">{row[0]}</th>
                  {row.slice(1).map((cell, i) => <td key={i} className="px-4 py-3 text-ink-soft">{cell}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default async function GuidePage({ params }: Props) {
  const guide = getGuide((await params).slug);
  if (!guide) notFound();
  const related = guide.related.map(getGuide).filter((g) => g !== undefined);

  return (
    <div className="container-page py-8">
      <JsonLd data={articleJsonLd(guide)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Property guides", path: "/guides" },
          { name: guide.short, path: `/guides/${guide.slug}` },
        ])}
      />
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-ink-soft">
        <Link href="/" className="hover:text-accent">Home</Link>
        <Chevron className="h-3.5 w-3.5 -rotate-90" />
        <Link href="/guides" className="hover:text-accent">Property guides</Link>
        <Chevron className="h-3.5 w-3.5 -rotate-90" />
        <span className="text-primary">{guide.short}</span>
      </nav>

      <article className="mx-auto mt-8 max-w-3xl">
        <h1 className="font-serif text-3xl font-semibold text-primary sm:text-4xl">{guide.title}</h1>
        <p className="mt-3 text-sm text-ink-soft">
          By CoralStones Properties. Sources last checked on{" "}
          <time dateTime={guide.updated}>{formatDate(guide.updated)}</time>.
        </p>
        <p className="mt-6 rounded-2xl border border-line bg-surface-muted p-6 text-lg leading-relaxed text-primary">
          {guide.answer}
        </p>

        {guide.sections.map((s) => <Section key={s.heading} {...s} />)}

        <section className="mt-10">
          <h2 className="font-serif text-2xl font-semibold text-primary">Sources</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-ink-soft marker:text-accent">
            {guide.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-2 hover:brightness-90">{s.label}</a>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm leading-relaxed text-ink-soft">
            This is general information, not legal or tax advice. Fees and laws change, so confirm
            them with{" "}
            <Link href="/conveyancers" className="text-accent underline underline-offset-2 hover:brightness-90">a licensed conveyancer</Link>{" "}
            before you act.
          </p>
        </section>

        <div className="mt-10">
          <ButtonLink href={guide.next.href} variant="coral">{guide.next.label}</ButtonLink>
        </div>
      </article>

      <section className="mt-16">
        <h2 className="mb-6 font-serif text-2xl font-semibold text-primary">Related guides</h2>
        <GuideCards guides={related} />
      </section>
    </div>
  );
}
