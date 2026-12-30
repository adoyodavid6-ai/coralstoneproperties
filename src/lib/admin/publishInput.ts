import { INTENT_LABEL, TYPE_LABEL } from "@/lib/labels";
import { MIN_PHOTOS } from "@/lib/listingPhotos/rules";

export type PublishRow = {
  title: string;
  type: string;
  intent: string;
  price: number;
  currency: string;
  price_period: string;
  beds: number | null;
  baths: number | null;
  size: number | null;
  size_unit: string | null;
  plot_size: number | null;
  plot_size_unit: string | null;
  country: string;
  county: string;
  area: string;
  lat: number;
  lng: number;
  description: string;
};
export type Review = { reviewer: string; checkedAt: string; evidence: string };
export type PublishInput = { row: PublishRow; review: Review; keep: string[]; alts: Map<string, string> };

/** Kenya's bounding box, to catch swapped or mistyped coordinates. */
const inKenya = (lat: number, lng: number) => lat >= -5 && lat <= 5.5 && lng >= 33.5 && lng <= 42;

/** Reads the publish form. Returns the first problem in plain words, or the listing. */
export function readPublishForm(form: FormData, today: string): { error: string } | PublishInput {
  const text = (k: string, max = 200) => String(form.get(k) ?? "").trim().slice(0, max);
  const number = (k: string) => {
    const v = text(k).replace(/,/g, "");
    return v === "" ? null : Number(v);
  };
  const bad = (v: number | null) => v !== null && (!Number.isFinite(v) || v < 0);

  const title = text("title");
  const county = text("county", 80);
  const area = text("area", 80);
  const description = text("description", 5000);
  const type = text("type");
  const intent = text("intent");
  const price = number("price");
  if (!title || !county || !area || !description) return { error: "Add the title, county, area and description." };
  if (!(type in TYPE_LABEL) || !(intent in INTENT_LABEL)) return { error: "Choose the property type and purpose." };
  if (price === null || bad(price) || price === 0) return { error: "Enter the price the owner confirmed, as a number." };

  const [beds, baths, size, plot] = ["beds", "baths", "size", "plotSize"].map(number);
  if ([beds, baths, size, plot].some(bad)) return { error: "Bedrooms, bathrooms and sizes must be numbers." };

  const [lat, lng] = text("location").split(",").map((v) => Number(v.trim() || NaN));
  if (!inKenya(lat, lng)) {
    return { error: "Enter the map location as latitude, longitude, for example -1.2793, 36.7662." };
  }

  const keep = form.getAll("photo").map(String);
  if (keep.length < MIN_PHOTOS) return { error: `Approve at least ${MIN_PHOTOS} photos.` };

  const review = { reviewer: text("reviewer", 120), checkedAt: text("checkedAt", 10), evidence: text("evidence", 300) };
  if (!review.reviewer || !review.evidence) return { error: "Record who reviewed the listing and where the evidence is kept." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(review.checkedAt) || review.checkedAt > today) {
    return { error: "Enter the date the review was done." };
  }
  for (const k of ["consent", "priceConfirmed", "photosGenuine"]) {
    if (form.get(k) !== "on") return { error: "Tick all three checks before publishing." };
  }

  const pick = (k: string, allowed: string[], fallback: string) => (allowed.includes(text(k)) ? text(k) : fallback);
  return {
    row: {
      title, type, intent, price, county, area, description, beds, baths, size,
      // The public map shows the neighbourhood (about 1 km), not the exact plot.
      lat: Math.round(lat * 100) / 100,
      lng: Math.round(lng * 100) / 100,
      currency: pick("currency", ["KES", "USD", "GBP"], "KES"),
      // How often the price is paid follows from what is on offer.
      price_period: type === "venue" ? "day" : { sale: "total", rent: "month", short_let: "night" }[intent] ?? "total",
      size_unit: size === null ? null : pick("sizeUnit", ["sqm", "sqft", "acres"], "sqm"),
      plot_size: plot,
      plot_size_unit: plot === null ? null : pick("plotSizeUnit", ["acres", "sqm"], "acres"),
      country: "Kenya",
    },
    review,
    keep,
    alts: new Map(keep.map((path) => [path, text(`alt:${path}`, 160)])),
  };
}

export function slugFor(title: string, id: string): string {
  const words = title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70);
  return `${words || "listing"}-${id.replace(/-/g, "").slice(0, 6)}`;
}
