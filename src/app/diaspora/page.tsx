import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { CheckShield, Globe, Phone } from "@/components/ui/icons";

export const metadata: Metadata = pageMeta({
  title: "Buying property in Kenya from abroad",
  description:
    "How to buy a home, land or an off-plan unit in Kenya while living abroad: ownership rules, power of attorney, checks and paying safely.",
  path: "/diaspora",
});

const STEPS = [
  { n: "01", title: "Identify the property", detail: "Browse listings on CoralStones. All listings show USD and GBP equivalents in addition to local currency." },
  { n: "02", title: "Appoint a local representative", detail: "Grant Power of Attorney (POA) to a trusted person or your conveyancer in-country. They can attend viewings, sign documents and lodge title transfers on your behalf. Your conveyancer can prepare the POA for you to sign abroad." },
  { n: "03", title: "Conduct due diligence", detail: "Your appointed conveyancer will search the title, confirm ownership and check for encumbrances. CoralStones' paid Full Title verification adds a second check where the lister has ordered it." },
  { n: "04", title: "Transfer funds through official channels", detail: "Use your bank's international wire transfer or a regulated FX provider (not informal channels). Retain proof of transfer — it is required for future title resales and to prove legitimate acquisition." },
  { n: "05", title: "Complete the transaction", detail: "Your POA holder signs the sale agreement and lodges the transfer with the land registry. Your name appears on the new title deed." },
  { n: "06", title: "Manage your property remotely", detail: "CoralStones can introduce you to property managers and letting agents in Kenya for ongoing management, rental income collection and maintenance." },
];

const CURRENCIES = [
  { pair: "KES", name: "Kenyan Shilling", note: "Most liquid EA market. USD widely accepted for high-value sales." },
  { pair: "USD", name: "US Dollar", note: "Common for high-value and diaspora purchases; a hedge against local FX swings." },
  { pair: "GBP", name: "Pound Sterling", note: "Popular with UK-based diaspora buyers; converted at the point of transfer." },
];

export default function DiasporaPage() {
  return (
    <>
      <section className="bg-surface-dark px-6 py-16 text-center">
        <p className="eyebrow text-white/75">Buying from abroad</p>
        <h1 className="mt-3 font-serif text-4xl font-semibold text-white sm:text-5xl">
          Buying property in Kenya from abroad
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-white/75">
          How Kenyans abroad and buyers from other countries can buy, invest in or rent out
          property in Kenya without being there.
        </p>
      </section>

      {/* Step by step */}
      <section className="container-page py-14 sm:py-18">
        <p className="eyebrow">The remote buying process</p>
        <h2 className="mt-3 font-serif text-3xl font-semibold text-primary">
          Six steps to owning property from abroad
        </h2>
        <div className="mt-10 space-y-5">
          {STEPS.map((s) => (
            <div key={s.n} className="flex gap-5 rounded-2xl border border-line bg-surface-raised px-6 py-5 shadow-card">
              <span className="figure grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent-soft text-sm font-semibold text-accent">{s.n}</span>
              <div>
                <h3 className="font-semibold text-primary">{s.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-ink-soft">{s.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Currency guide */}
      <section className="bg-surface-muted py-14">
        <div className="container-page">
          <p className="eyebrow">Currency guide</p>
          <h2 className="mt-3 font-serif text-2xl font-semibold text-primary">What currency do you pay in?</h2>
          <p className="mt-3 text-sm text-ink-soft max-w-2xl">
            Property prices in Kenya are usually quoted in shillings, but many high-value
            transactions (especially for foreign buyers) are completed in USD. Always transfer through
            a regulated bank or FX provider — proof of transfer is required for future resales.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CURRENCIES.map((c) => (
              <div key={c.pair} className="rounded-xl border border-line bg-surface-raised p-5">
                <p className="figure text-lg font-semibold text-accent">{c.pair}</p>
                <p className="text-sm font-medium text-primary">{c.name}</p>
                <p className="mt-2 text-xs text-ink-soft">{c.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* POA & legal */}
      <section className="container-page py-14 sm:py-18">
        <div className="mx-auto max-w-3xl">
          <p className="eyebrow">Legal framework</p>
          <h2 className="mt-3 font-serif text-2xl font-semibold text-primary">Power of attorney &amp; foreign ownership</h2>
          <div className="mt-6 space-y-4 text-sm leading-relaxed text-ink-soft">
            <p>
              <strong className="text-primary">Can foreigners own property in Kenya?</strong> Yes,
              on a lease of up to 99 years, which includes apartments. Freehold is for citizens, and
              agricultural land is largely closed to foreigners. Dual citizens count as citizens.{" "}
              <Link href="/guides/can-foreigners-buy-property-in-kenya" className="font-semibold text-accent hover:brightness-90">Read the rules for foreign buyers</Link>.
            </p>
            <p>
              <strong className="text-primary">Power of Attorney (POA)</strong> allows a trusted individual
              in Kenya, often your conveyancer, to sign documents on your behalf. Sign it before a notary
              public or at a Kenyan embassy or high commission, then have it stamped and registered in
              Kenya.{" "}
              <Link href="/guides/power-of-attorney-kenya-property" className="font-semibold text-accent hover:brightness-90">See how to do it, step by step</Link>.
            </p>
            <p>
              <strong className="text-primary">Buying off-plan</strong> means paying before the home is
              built. No law in Kenya makes a developer keep your deposit in a separate account, so the
              sale agreement has to protect it.{" "}
              <Link href="/guides/buying-off-plan-property-in-kenya" className="font-semibold text-accent hover:brightness-90">See what to check first</Link>.
            </p>
            <p>
              <strong className="text-primary">Proof of funds</strong> is required for all property
              purchases above certain thresholds. Keep full records of your international wire transfers.
              Some countries require evidence of source of funds for amounts above USD 10,000.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/conveyancers" className="text-sm font-semibold text-accent hover:brightness-90">
              Find a licensed conveyancer →
            </Link>
          </div>
        </div>
      </section>

      {/* CoralStones diaspora services */}
      <section className="bg-surface-dark py-14">
        <div className="container-page">
          <p className="eyebrow text-white/75 text-center">How we help diaspora buyers</p>
          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            {[
              { icon: <Globe className="h-6 w-6 text-accent" />, title: "USD & GBP pricing", body: "All listings show USD and GBP equivalents alongside local currency — no guesswork." },
              { icon: <CheckShield className="h-6 w-6 text-accent" />, title: "Remote verification", body: "Look for the Title verified badge: it means a title search was done, without you needing to be in the country." },
              { icon: <Phone className="h-6 w-6 text-accent" />, title: "Remote-friendly enquiries", body: "Enquire, ask questions and arrange viewings through a local representative — all without being in the country." },
            ].map((s) => (
              <div key={s.title} className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <div className="grid h-10 w-10 place-items-center rounded-full bg-accent-soft/10">{s.icon}</div>
                <h3 className="mt-3 font-semibold text-white">{s.title}</h3>
                <p className="mt-1.5 text-sm text-white/75">{s.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/search" variant="coral">Browse listings</ButtonLink>
            <ButtonLink href="/contact" variant="inverse">Speak to our diaspora team</ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
