import type { Metadata } from "next";
import { GuideCards } from "@/components/seo/GuideCards";
import { JsonLd } from "@/components/seo/JsonLd";
import { GUIDES } from "@/lib/guides";
import { breadcrumbJsonLd, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Property guides for Kenya",
  description:
    "Plain guides to buying, selling and letting property in Kenya: title searches, stamp duty, foreign ownership, power of attorney and tax.",
  path: "/guides",
});

export default function GuidesPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Property guides", path: "/guides" }])} />
      <section className="bg-surface-dark px-6 py-16 text-center">
        <p className="eyebrow text-white/75">Know before you pay</p>
        <h1 className="mt-3 font-serif text-4xl font-semibold text-white sm:text-5xl">Property guides for Kenya</h1>
        <p className="mx-auto mt-4 max-w-xl text-base text-white/75">
          How buying, selling and letting work in Kenya, for people at home and abroad. Each guide
          names its sources and the date we last checked them.
        </p>
      </section>
      <section className="container-page py-14 sm:py-18">
        <GuideCards guides={GUIDES} level="h2" />
      </section>
    </>
  );
}
