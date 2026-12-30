"use client";

import { useState } from "react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { CheckShield, Pin, Phone, Users, Sparkle, Chevron } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { sendListingLead } from "@/lib/leads/actions";
import { PhotoUploader, readyPhotos, type FormPhoto } from "@/components/list/PhotoUploader";
import { MIN_PHOTOS } from "@/lib/listingPhotos/rules";
import { startVerificationPayment } from "@/lib/payment/actions";

// ── Types ────────────────────────────────────────────────────────────────────
type Intent = "sale" | "rent" | "short_let";
type PropertyType = "house" | "apartment" | "land" | "commercial" | "off_plan";
type Country = "Kenya" | "Uganda" | "Tanzania" | "Rwanda";
type OwnerType = "owner" | "agent" | "developer";
type VerifTier = "free" | "basic" | "standard" | "title";
type Currency = "KES" | "USD" | "GBP";

type FormData = {
  intent: Intent | "";
  propertyType: PropertyType | "";
  country: Country | "";
  title: string;
  city: string;
  price: string;
  currency: Currency;
  beds: string;
  baths: string;
  size: string;
  description: string;
  ownerType: OwnerType | "";
  name: string;
  email: string;
  phone: string;
  verifTier: VerifTier;
};

const EMPTY: FormData = {
  intent: "", propertyType: "", country: "",
  title: "", city: "", price: "", currency: "KES",
  beds: "", baths: "", size: "",
  description: "",
  ownerType: "", name: "", email: "", phone: "", verifTier: "free",
};

// ── Static data ───────────────────────────────────────────────────────────────
const INTENTS: { value: Intent; label: string; sub: string }[] = [
  { value: "sale",      label: "For sale",   sub: "Outright purchase" },
  { value: "rent",      label: "For rent",   sub: "Monthly tenancy" },
  { value: "short_let", label: "Short-let",  sub: "Days / weeks" },
];

const TYPES: { value: PropertyType; label: string; emoji: string }[] = [
  { value: "house",      label: "House / Villa",    emoji: "🏡" },
  { value: "apartment",  label: "Apartment / Flat", emoji: "🏢" },
  { value: "land",       label: "Land & Plots",     emoji: "🌍" },
  { value: "commercial", label: "Commercial",        emoji: "🏬" },
  { value: "off_plan",   label: "Off-plan",          emoji: "🏗️" },
];

// Kenya is live; the rest are on the roadmap (see src/lib/countries.ts).
const COUNTRIES: { value: Country; flag: string; cities: string; comingSoon?: boolean }[] = [
  { value: "Kenya",    flag: "🇰🇪", cities: "Nairobi, Mombasa, Kisumu" },
  { value: "Uganda",   flag: "🇺🇬", cities: "Kampala, Entebbe, Jinja",       comingSoon: true },
  { value: "Tanzania", flag: "🇹🇿", cities: "Dar es Salaam, Zanzibar, Arusha", comingSoon: true },
  { value: "Rwanda",   flag: "🇷🇼", cities: "Kigali, Musanze, Rubavu",       comingSoon: true },
];

const OWNER_TYPES: { value: OwnerType; label: string; sub: string }[] = [
  { value: "owner",     label: "Property owner",    sub: "I own this property" },
  { value: "agent",     label: "Licensed agent",    sub: "Representing a client" },
  { value: "developer", label: "Developer",          sub: "New project / off-plan" },
];

const VERIF_TIERS: { value: VerifTier; label: string; price: string; amount: number; sub: string; highlight?: boolean }[] = [
  { value: "free",     label: "Free review", price: "KSh 0",  amount: 0,    sub: "Our team reviews your listing. Shown as Reviewed, with no verified badge." },
  { value: "basic",    label: "Listing",    price: "KSh 1,000", amount: 1000, sub: "Listing photos, location and details confirmed." },
  { value: "standard", label: "Standard",   price: "KSh 2,500", amount: 2500, sub: "Listing + agent identity & licence checked.", highlight: true },
  { value: "title",    label: "Full Title", price: "KSh 5,000", amount: 5000, sub: "Title deed search + full ownership confirmation." },
];

const CURRENCIES: Currency[] = ["KES", "USD", "GBP"];

// ── Small helpers ─────────────────────────────────────────────────────────────
function PillRadio<T extends string>({
  options, value, onChange, className,
}: {
  options: { value: T; label: string; sub?: string; emoji?: string }[];
  value: T | "";
  onChange: (v: T) => void;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap gap-3", className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "flex flex-col items-start rounded-xl border px-4 py-3 text-left text-sm transition-all",
            value === o.value
              ? "border-accent bg-accent-soft text-accent ring-1 ring-accent"
              : "border-line bg-surface-raised text-ink-soft hover:border-accent/40 hover:text-ink",
          )}
        >
          {o.emoji && <span className="mb-1 text-xl leading-none">{o.emoji}</span>}
          <span className="font-semibold text-inherit leading-snug">{o.label}</span>
          {o.sub && <span className="mt-0.5 text-xs text-ink-soft">{o.sub}</span>}
        </button>
      ))}
    </div>
  );
}

function Field({
  label, hint, group, children,
}: {
  label: string; hint?: string;
  /** Set when the field holds several controls, such as a row of choices. */
  group?: boolean;
  children: React.ReactNode;
}) {
  const text = (
    <>
      {label}
      {hint && <span className="ml-1.5 text-xs font-normal text-ink-soft">{hint}</span>}
    </>
  );
  const textCls = "mb-1.5 block text-sm font-semibold text-primary";
  if (group) {
    return (
      <fieldset>
        <legend className={textCls}>{text}</legend>
        {children}
      </fieldset>
    );
  }
  return (
    <label className="block">
      <span className={textCls}>{text}</span>
      {children}
    </label>
  );
}

const inputCls =
  "w-full rounded-lg border border-line bg-surface-raised px-3.5 py-2.5 text-sm text-primary placeholder:text-ink-soft focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 transition-colors";

// ── Progress bar ──────────────────────────────────────────────────────────────
const STEPS = ["Listing type", "Property details", "Description & photos", "Contact & review"];

function ProgressBar({ step }: { step: number }) {
  return (
    <div className="mb-8">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-widest text-accent">
          Step {step} of {STEPS.length}
        </span>
        <span className="text-xs text-ink-soft">{STEPS[step - 1]}</span>
      </div>
      <div className="h-1 w-full overflow-hidden rounded-full bg-line">
        <div
          className="h-full rounded-full bg-accent transition-all duration-500"
          style={{ width: `${(step / STEPS.length) * 100}%` }}
        />
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function ListPropertyPage() {
  const [step, setStep]       = useState<1 | 2 | 3 | 4 | 5>(1);
  const [data, setData]       = useState<FormData>(EMPTY);
  const [submitted, setSubmit] = useState(false);
  const [pending, setPending]  = useState(false);
  const [error, setError]      = useState("");
  const [company, setCompany]  = useState(""); // honeypot
  const [photos, setPhotos]    = useState<FormPhoto[]>([]);
  const [consent, setConsent]  = useState(false);
  // Groups this form's photo uploads. Made on first use, so the server and browser agree.
  const [submission]           = useState(() => (typeof window === "undefined" ? "" : crypto.randomUUID()));

  const set = <K extends keyof FormData>(k: K, v: FormData[K]) =>
    setData((d) => ({ ...d, [k]: v }));

  async function submit() {
    if (!canAdvance() || pending) return;
    setPending(true);
    setError("");

    // 1) Capture the listing enquiry first — never lost even if payment is abandoned.
    const res = await sendListingLead({ ...data, photos: readyPhotos(photos), consent, company });
    if (!res.ok) {
      setPending(false);
      setError(res.error ?? "Something went wrong. Please try again.");
      return;
    }

    // 2) The free review has nothing to pay. Paid checks go to Paystack.
    const tier = VERIF_TIERS.find((t) => t.value === data.verifTier);
    if (!tier || tier.amount === 0) {
      setPending(false);
      setSubmit(true);
      return;
    }
    const pay = await startVerificationPayment({
      listingTitle: data.title,
      tier: tier.value,
      tierLabel: tier.label,
      amount: tier.amount,
      currency: "KES",
      name: data.name,
      email: data.email,
    });

    if (pay.ok && "paymentUrl" in pay) {
      window.location.assign(pay.paymentUrl); // → Paystack hosted checkout
      return;
    }

    // Gateway not configured (demo) → show the normal success screen.
    setPending(false);
    setSubmit(true);
  }

  const showBedBath = data.propertyType !== "land" && data.propertyType !== "commercial";

  function canAdvance() {
    if (step === 1) return data.intent && data.propertyType && data.country;
    if (step === 2) return data.title && data.city && data.price;
    // Wait for photos still on their way, so none is lost.
    if (step === 3) return data.description.length >= 20 && photos.every((p) => p.path || p.error);
    if (step === 4) return data.ownerType && data.name && data.email && data.phone && consent;
    return true;
  }

  function next() { if (canAdvance()) setStep((s) => (s < 5 ? ((s + 1) as typeof step) : s)); }
  function back() { setStep((s) => (s > 1 ? ((s - 1) as typeof step) : s)); }

  // ── Success screen ──────────────────────────────────────────────────────────
  if (submitted) {
    return (
      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <span className="grid h-20 w-20 place-items-center rounded-full bg-accent-soft text-accent">
          <CheckShield className="h-10 w-10" />
        </span>
        <h1 className="mt-6 font-serif text-3xl font-semibold text-primary">
          Listing submitted!
        </h1>
        <p className="mt-3 max-w-sm text-ink-soft">
          Our team will review your listing as quickly as we can. Once it passes, it goes
          live across the platform.
          {readyPhotos(photos).length < MIN_PHOTOS &&
            ` It needs at least ${MIN_PHOTOS} photos first, so we'll contact you for the rest.`}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/" variant="coral">Back to home</ButtonLink>
          <ButtonLink href="/search" variant="outline">Browse listings</ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section className="bg-surface-dark px-6 py-14 text-center">
        <p className="eyebrow text-white/75">CoralStones Properties</p>
        <h1 className="mt-3 font-serif text-4xl font-semibold text-white sm:text-5xl">
          List on East Africa&apos;s<br />
          <span className="text-rose">trust-first</span> platform
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-white/75">
          Put your property in front of serious buyers and tenants across
          Kenya. Every listing gets a free review, and paid checks can add
          verified badges.
        </p>
      </section>

      {/* ── Trust strip ───────────────────────────────────────────────────── */}
      <section className="border-b border-line bg-surface-muted">
        <div className="container-page grid divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {[
            { icon: <CheckShield className="h-5 w-5 text-accent" />, label: "Free review", sub: "Before every listing goes live" },
            { icon: <Sparkle className="h-5 w-5 text-accent" />,     label: "Fast to go live",  sub: "After our review" },
            { icon: <Users className="h-5 w-5 text-accent" />,        label: "Direct enquiries", sub: "Buyers contact you directly" },
          ].map((t) => (
            <div key={t.label} className="flex items-center gap-3 px-6 py-5">
              <span className="shrink-0">{t.icon}</span>
              <div>
                <p className="text-sm font-semibold text-primary">{t.label}</p>
                <p className="text-xs text-ink-soft">{t.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Form ──────────────────────────────────────────────────────────── */}
      <section className="container-page py-14 sm:py-18">
        <div className="mx-auto max-w-2xl">
          {step < 5 && <ProgressBar step={step} />}

          {/* ── Step 1: Listing type ─────────────────────────────────────── */}
          {step === 1 && (
            <div className="space-y-8">
              <Field group label="What is the purpose of this listing?">
                <PillRadio
                  options={INTENTS}
                  value={data.intent}
                  onChange={(v) => set("intent", v)}
                  className="mt-2"
                />
              </Field>

              <Field group label="Property type">
                <PillRadio
                  options={TYPES}
                  value={data.propertyType}
                  onChange={(v) => set("propertyType", v)}
                  className="mt-2"
                />
              </Field>

              <Field group label="Country">
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  {COUNTRIES.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      disabled={c.comingSoon}
                      aria-pressed={data.country === c.value}
                      onClick={() => set("country", c.value)}
                      title={c.comingSoon ? "Coming soon" : undefined}
                      className={cn(
                        "flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all",
                        c.comingSoon
                          ? "cursor-not-allowed border-dashed border-line bg-surface-raised opacity-70"
                          : data.country === c.value
                          ? "border-accent bg-accent-soft ring-1 ring-accent"
                          : "border-line bg-surface-raised hover:border-accent/40",
                      )}
                    >
                      <span className={cn("text-2xl leading-none", c.comingSoon && "grayscale")}>{c.flag}</span>
                      <div className="flex-1">
                        <p className={cn("text-sm font-semibold", !c.comingSoon && data.country === c.value ? "text-accent" : c.comingSoon ? "text-ink-soft" : "text-primary")}>
                          {c.value}
                        </p>
                        <p className="text-xs text-ink-soft">{c.cities}</p>
                      </div>
                      {c.comingSoon && (
                        <span className="shrink-0 rounded-full bg-surface-muted px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-ink-soft">
                          Coming soon
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </Field>
            </div>
          )}

          {/* ── Step 2: Property details ──────────────────────────────────── */}
          {step === 2 && (
            <div className="space-y-6">
              <Field label="Listing title" hint='e.g. "4-bed villa in Karen, Nairobi"'>
                <input
                  className={inputCls}
                  placeholder="Give your property a clear, descriptive title"
                  value={data.title}
                  onChange={(e) => set("title", e.target.value)}
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="City / Area">
                  <input
                    className={inputCls}
                    placeholder={data.country ? `e.g. ${COUNTRIES.find(c => c.value === data.country)?.cities.split(",")[0]}` : "City or neighbourhood"}
                    value={data.city}
                    onChange={(e) => set("city", e.target.value)}
                  />
                </Field>

                <Field group label="Price" hint="asking price">
                  <div className="flex gap-2">
                    <select
                      aria-label="Currency"
                      // Strip w-full from inputCls — cn() can't merge, so w-full
                      // would otherwise override the fixed width and hog the row.
                      className={cn(inputCls.replace("w-full", "w-20"), "shrink-0 px-2")}
                      value={data.currency}
                      onChange={(e) => set("currency", e.target.value as Currency)}
                    >
                      {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <input
                      className={cn(inputCls, "flex-1")}
                      aria-label="Price"
                      inputMode="numeric"
                      placeholder={data.intent === "short_let" ? "per night" : "0"}
                      value={data.price}
                      onChange={(e) => set("price", e.target.value)}
                    />
                  </div>
                </Field>
              </div>

              {showBedBath && (
                <div className="grid gap-4 sm:grid-cols-3">
                  <Field label="Bedrooms">
                    <input
                      className={inputCls}
                      type="number"
                      min="0"
                      placeholder="e.g. 3"
                      value={data.beds}
                      onChange={(e) => set("beds", e.target.value)}
                    />
                  </Field>
                  <Field label="Bathrooms">
                    <input
                      className={inputCls}
                      type="number"
                      min="0"
                      placeholder="e.g. 2"
                      value={data.baths}
                      onChange={(e) => set("baths", e.target.value)}
                    />
                  </Field>
                  <Field label="Size" hint="sq m / acres">
                    <input
                      className={inputCls}
                      placeholder="e.g. 180"
                      value={data.size}
                      onChange={(e) => set("size", e.target.value)}
                    />
                  </Field>
                </div>
              )}

              {!showBedBath && (
                <Field label="Plot / floor size" hint="acres or sq m">
                  <input
                    className={inputCls}
                    placeholder="e.g. 0.5 acres"
                    value={data.size}
                    onChange={(e) => set("size", e.target.value)}
                  />
                </Field>
              )}
            </div>
          )}

          {/* ── Step 3: Description & photos ─────────────────────────────── */}
          {step === 3 && (
            <div className="space-y-6">
              <Field label="Property description" hint="at least 20 characters">
                <textarea
                  className={cn(inputCls, "min-h-36 resize-y")}
                  placeholder="Describe the property — highlights, condition, nearby amenities, access roads, any unique features…"
                  value={data.description}
                  onChange={(e) => set("description", e.target.value)}
                />
                <p className="mt-1 text-right text-xs text-ink-soft">
                  {data.description.length} characters
                </p>
              </Field>

              <PhotoUploader submission={submission} photos={photos} onChange={setPhotos} />

              <div className="rounded-xl border border-brand-soft bg-brand-soft/40 px-5 py-4">
                <p className="flex items-center gap-2 text-sm font-semibold text-primary">
                  <Sparkle className="h-4 w-4 text-accent" />
                  AI listing assistant
                </p>
                <p className="mt-1 text-xs text-ink-soft">
                  After you submit, our AI will suggest improvements to your title and
                  description to maximise search visibility — reviewed by our team before going live.
                </p>
              </div>
            </div>
          )}

          {/* ── Step 4: Contact & verification ────────────────────────────── */}
          {step === 4 && (
            <div className="space-y-8">
              <div className="space-y-5">
                <h2 className="font-serif text-lg font-semibold text-primary">Your details</h2>

                <Field group label="You are listing as">
                  <PillRadio
                    options={OWNER_TYPES}
                    value={data.ownerType}
                    onChange={(v) => set("ownerType", v)}
                    className="mt-2"
                  />
                </Field>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Full name">
                    <input
                      className={inputCls}
                      placeholder="Your legal name"
                      value={data.name}
                      onChange={(e) => set("name", e.target.value)}
                    />
                  </Field>
                  <Field label="Email">
                    <input
                      className={inputCls}
                      type="email"
                      placeholder="you@example.com"
                      value={data.email}
                      onChange={(e) => set("email", e.target.value)}
                    />
                  </Field>
                </div>

                <Field label="WhatsApp / phone number">
                  <input
                    className={inputCls}
                    type="tel"
                    placeholder="+254 700 000 000"
                    value={data.phone}
                    onChange={(e) => set("phone", e.target.value)}
                  />
                </Field>
              </div>

              {/* Verification tier */}
              <div className="space-y-4">
                <div>
                  <h2 className="font-serif text-lg font-semibold text-primary">Review and verification</h2>
                  <p className="mt-1 text-sm text-ink-soft">
                    The review is free for every listing. Choose a paid check only if you want a
                    verified badge.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {VERIF_TIERS.map((t) => (
                    <button
                      key={t.value}
                      type="button"
                      aria-pressed={data.verifTier === t.value}
                      onClick={() => set("verifTier", t.value)}
                      className={cn(
                        "relative flex flex-col rounded-xl border p-4 text-left transition-all",
                        data.verifTier === t.value
                          ? "border-accent bg-accent-soft ring-1 ring-accent"
                          : "border-line bg-surface-raised hover:border-accent/40",
                        t.highlight && data.verifTier !== t.value && "border-brand-soft bg-brand-soft/30",
                      )}
                    >
                      {t.highlight && (
                        <span className="absolute right-3 top-3 rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-ink-black">
                          Popular
                        </span>
                      )}
                      <p className={cn("text-sm font-semibold", data.verifTier === t.value ? "text-accent" : "text-primary")}>
                        {t.label}
                      </p>
                      <p className="figure mt-1 text-base font-semibold text-primary">{t.price}</p>
                      <p className="mt-2 text-xs leading-relaxed text-ink-soft">{t.sub}</p>
                    </button>
                  ))}
                </div>

                <p className="text-xs text-ink-soft">
                  Paid checks are optional. Payment is handled
                  after submission. See{" "}
                  <Link href="/pricing" className="text-accent underline underline-offset-2">
                    full pricing details
                  </Link>
                  .
                </p>
              </div>
            </div>
          )}

          {step === 4 && (
            <label className="mt-8 flex items-start gap-3 text-sm text-ink-soft">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 accent-[#a83c16]"
              />
              <span>
                I own this property, or the owner has given me permission to list it. The details and
                photos are true and mine to use.
              </span>
            </label>
          )}

          {/* ── Navigation buttons ────────────────────────────────────────── */}
          <div className={cn("mt-10 flex", step > 1 ? "justify-between" : "justify-end")}>
            {step > 1 && (
              <button
                type="button"
                onClick={back}
                className="flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-ink-soft transition-colors hover:text-primary"
              >
                <Chevron className="h-4 w-4 rotate-90" />
                Back
              </button>
            )}

            {step < 4 ? (
              <button
                type="button"
                onClick={next}
                disabled={!canAdvance()}
                className={cn(
                  "flex items-center gap-2 rounded-full px-7 py-2.5 text-sm font-semibold transition-all",
                  canAdvance()
                    ? "bg-accent text-ink-black hover:bg-accent-hover"
                    : "cursor-not-allowed bg-line text-ink-soft",
                )}
              >
                Continue
                <Chevron className="h-4 w-4 -rotate-90" />
              </button>
            ) : (
              <button
                type="button"
                onClick={submit}
                disabled={!canAdvance() || pending}
                className={cn(
                  "flex items-center gap-2 rounded-full px-7 py-2.5 text-sm font-semibold transition-all",
                  canAdvance() && !pending
                    ? "bg-accent text-ink-black hover:bg-accent-hover"
                    : "cursor-not-allowed bg-line text-ink-soft",
                )}
              >
                <CheckShield className="h-4 w-4" />
                {pending ? "Submitting…" : "Submit for review"}
              </button>
            )}
          </div>

          {/* Honeypot — hidden from real users, catches bots */}
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="hidden"
          />

          {step === 4 && error && (
            <p role="alert" className="mt-4 rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger">
              {error}
            </p>
          )}

          {step === 1 && (
            <p className="mt-4 text-center text-xs text-ink-soft">
              Already listed with us?{" "}
              <Link href="/pricing" className="text-accent hover:brightness-90">
                View agent plans →
              </Link>
            </p>
          )}
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────────────────────── */}
      <section className="bg-surface-muted py-14">
        <div className="container-page">
          <p className="eyebrow mb-6 text-center">How it works</p>
          <div className="grid gap-6 sm:grid-cols-3">
            {[
              {
                icon: <Pin className="h-6 w-6 text-accent" />,
                step: "01",
                title: "Submit your listing",
                body: "Fill in the details, add your photos, and choose the free review or a paid check.",
              },
              {
                icon: <CheckShield className="h-6 w-6 text-accent" />,
                step: "02",
                title: "We review",
                body: "Our team reviews every listing before it goes live. Paid checks cover the listing, the agent and the title.",
              },
              {
                icon: <Phone className="h-6 w-6 text-accent" />,
                step: "03",
                title: "Enquiries arrive",
                body: "Serious buyers and tenants find your listing and contact you directly via enquiry, WhatsApp or call.",
              },
            ].map((s) => (
              <div key={s.step} className="flex gap-4 rounded-2xl border border-line bg-surface-raised p-6 shadow-card">
                <div className="shrink-0">
                  <div className="grid h-10 w-10 place-items-center rounded-full bg-accent-soft">
                    {s.icon}
                  </div>
                </div>
                <div>
                  <p className="figure text-xs font-semibold text-accent">{s.step}</p>
                  <h2 className="mt-1 font-semibold text-primary">{s.title}</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{s.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Bottom CTA ────────────────────────────────────────────────────── */}
      <section className="bg-surface-dark py-12 text-center">
        <p className="font-semibold text-white">Need help listing or want a managed service?</p>
        <p className="mt-1 text-sm text-white/75">
          Talk to our team — we&apos;ll handle the whole process for you.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/pricing" variant="coral" size="sm">
            View agent plans
          </ButtonLink>
          <ButtonLink href="/" variant="inverse" size="sm">
            Back to home
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
