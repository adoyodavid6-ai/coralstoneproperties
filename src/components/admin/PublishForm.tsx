"use client";

import Link from "next/link";
import { startTransition, useActionState } from "react";
import { Field, inputClass } from "@/components/admin/ui";
import { INTENT_LABEL, TYPE_LABEL } from "@/lib/labels";
import { MIN_PHOTOS } from "@/lib/listingPhotos/rules";
import { publishSubmission, type PublishState } from "@/lib/admin/submissionActions";
import type { Submission } from "@/lib/admin/submissions";

const CHECKS = [
  ["consent", "The owner has agreed in writing to this listing."],
  ["priceConfirmed", "The owner has confirmed the price."],
  ["photosGenuine", "The approved photos show this property and the lister may use them."],
] as const;

export function PublishForm({
  submission: s,
  photos,
  today,
}: {
  submission: Submission;
  photos: { path: string; alt: string; url: string }[];
  today: string;
}) {
  const [state, action, pending] = useActionState<PublishState, FormData>(publishSubmission, undefined);
  const d = s.details;
  const isLand = d.propertyType === "land";
  const size = String(d.size ?? "").match(/[\d.,]+/)?.[0] ?? "";

  if (state?.slug) {
    return (
      <p role="status" className="text-sm text-primary">
        Published.{" "}
        <Link href={`/property/${state.slug}`} className="font-semibold text-accent underline">
          View the listing
        </Link>
      </p>
    );
  }

  return (
    // onSubmit rather than `action`, so a mistake doesn't clear what was typed.
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="space-y-5"
    >
      <input type="hidden" name="id" value={s.id} />
      <Field label="Title">
        <input name="title" required defaultValue={s.title} className={inputClass} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Type">
          <select name="type" defaultValue={d.propertyType} className={inputClass}>
            {Object.entries(TYPE_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </Field>
        <Field label="Purpose">
          <select name="intent" defaultValue={d.intent} className={inputClass}>
            {Object.entries(INTENT_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </Field>
        <Field label="Price">
          <span className="flex gap-2">
            <select name="currency" aria-label="Currency" defaultValue={d.currency} className={`${inputClass} max-w-24`}>
              {["KES", "USD", "GBP"].map((c) => <option key={c}>{c}</option>)}
            </select>
            <input name="price" required inputMode="numeric" defaultValue={d.price} className={inputClass} />
          </span>
        </Field>
        <Field label="County">
          <input name="county" required placeholder="e.g. Nairobi" className={inputClass} />
        </Field>
        <Field label={`Area (they wrote: ${d.city})`}>
          <input name="area" required placeholder="e.g. Kilimani" className={inputClass} />
        </Field>
        <Field label="Map location">
          <input name="location" required placeholder="-1.2793, 36.7662" className={inputClass} />
        </Field>
        <Field label="Bedrooms">
          <input name="beds" type="number" min="0" defaultValue={d.beds} className={inputClass} />
        </Field>
        <Field label="Bathrooms">
          <input name="baths" type="number" min="0" defaultValue={d.baths} className={inputClass} />
        </Field>
        <Field label={`Internal size${!isLand && d.size ? ` (they wrote: ${d.size})` : ""}`}>
          <span className="flex gap-2">
            <input name="size" inputMode="decimal" defaultValue={isLand ? "" : size} className={inputClass} />
            <select name="sizeUnit" aria-label="Internal size unit" className={`${inputClass} max-w-24`}>
              {["sqm", "sqft", "acres"].map((u) => <option key={u}>{u}</option>)}
            </select>
          </span>
        </Field>
        <Field label={`Plot size${isLand && d.size ? ` (they wrote: ${d.size})` : ""}`}>
          <span className="flex gap-2">
            <input name="plotSize" inputMode="decimal" defaultValue={isLand ? size : ""} className={inputClass} />
            <select name="plotSizeUnit" aria-label="Plot size unit" className={`${inputClass} max-w-24`}>
              {["acres", "sqm"].map((u) => <option key={u}>{u}</option>)}
            </select>
          </span>
        </Field>
      </div>
      <Field label="Description">
        <textarea name="description" required rows={6} defaultValue={s.description} className={inputClass} />
      </Field>

      <fieldset>
        <legend className="text-sm font-semibold text-primary">
          Photos to publish (at least {MIN_PHOTOS}, in the lister&apos;s order)
        </legend>
        {photos.length === 0 && <p className="mt-2 text-sm text-ink-soft">No photos were sent.</p>}
        <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((p, i) => (
            <li key={p.path} className="rounded-xl border border-line p-3">
              {/* Private, short-lived link, so it must not go through the image cache. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.url} alt={p.alt || `Submitted photo ${i + 1}`} className="aspect-[4/3] w-full rounded-lg object-cover" />
              <label className="mt-2 flex items-center gap-2 text-sm text-primary">
                <input type="checkbox" name="photo" value={p.path} defaultChecked /> Approve photo {i + 1}
              </label>
              <input name={`alt:${p.path}`} aria-label={`What photo ${i + 1} shows`} defaultValue={p.alt} placeholder="What it shows" className={`${inputClass} mt-2`} />
            </li>
          ))}
        </ul>
      </fieldset>

      <fieldset className="rounded-xl border border-line p-4">
        <legend className="px-1 text-sm font-semibold text-primary">Basic review</legend>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Reviewed by"><input name="reviewer" required className={inputClass} /></Field>
          <Field label="Reviewed on"><input name="checkedAt" type="date" required max={today} className={inputClass} /></Field>
          <Field label="Where the evidence is kept"><input name="evidence" required placeholder="e.g. Drive folder link" className={inputClass} /></Field>
        </div>
        {CHECKS.map(([name, label]) => (
          <label key={name} className="mt-3 flex items-start gap-2 text-sm text-primary">
            <input type="checkbox" name={name} required className="mt-1" /> {label}
          </label>
        ))}
      </fieldset>

      {state?.error && (
        <p role="alert" className="rounded-xl border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className="rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-ink-black hover:bg-accent-hover disabled:opacity-50">
        {pending ? "Publishing…" : "Publish listing"}
      </button>
    </form>
  );
}
