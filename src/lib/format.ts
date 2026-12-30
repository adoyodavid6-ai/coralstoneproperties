import type { Currency, DisplayCurrency, PricePeriod, Property } from "./types";

const CURRENCY_SYMBOL: Record<Currency, string> = {
  KES: "KSh",
  UGX: "USh",
  TZS: "TSh",
  RWF: "FRw",
  USD: "$",
  GBP: "£",
};

/**
 * Indicative FX expressed as units-per-1-KES (demo values — real rates via adapter later).
 * KES is the internal base; each listing is priced and displayed in its own currency.
 */
const FX_FROM_KES: Record<Currency, number> = {
  KES: 1,
  UGX: 28.7, // ~3,700 UGX / USD
  TZS: 20.2, // ~2,600 TZS / USD
  RWF: 10.1, // ~1,300 RWF / USD
  USD: 1 / 129,
  GBP: 1 / 164,
};

export function convert(amountKes: number, to: Currency): number {
  return amountKes * FX_FROM_KES[to];
}

/** Convert an amount between any two East African / diaspora currencies. */
export function convertBetween(amount: number, from: Currency, to: Currency): number {
  if (from === to) return amount;
  return convert(amount / FX_FROM_KES[from], to);
}

/** Resolve the price-toggle display mode against a listing's native currency. */
export function resolveCurrency(display: DisplayCurrency, native: Currency): Currency {
  return display === "local" ? native : display;
}

export function formatMoney(
  amount: number,
  currency: Currency = "KES",
  opts: { compact?: boolean } = {},
): string {
  const symbol = CURRENCY_SYMBOL[currency];
  if (opts.compact && amount >= 1_000_000) {
    return `${symbol} ${(amount / 1_000_000).toFixed(amount % 1_000_000 === 0 ? 0 : 1)}M`;
  }
  const rounded = Math.round(amount);
  return `${symbol} ${rounded.toLocaleString("en-KE")}`;
}

const PERIOD_SUFFIX: Record<PricePeriod, string> = {
  total: "",
  month: "/mo",
  night: "/night",
  day: "/day",
};

/** Full price label with period suffix. `display` may be "local" (each listing in its own currency). */
export function priceLabel(property: Property, display: DisplayCurrency = "local"): string {
  const target = resolveCurrency(display, property.currency);
  const amount = convertBetween(property.price, property.currency, target);
  return `${formatMoney(amount, target)}${PERIOD_SUFFIX[property.pricePeriod]}`;
}

export function formatNumber(n: number): string {
  return n.toLocaleString("en-KE");
}

/** "1 December 2026" */
export function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Nairobi",
  });
}

/** How many days a listing keeps its "New" label. */
export const NEW_LISTING_DAYS = 14;

/** Today's date in Nairobi, as YYYY-MM-DD. */
export function nairobiToday(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Nairobi" }).format(now);
}

/** Calendar day in Nairobi, as a day count, so ages change at local midnight. */
function nairobiDay(date: Date): number {
  return Math.floor((date.getTime() + 3 * 3_600_000) / 86_400_000);
}

/** Whole days since a listing's date, measured against the real clock. */
export function daysOnMarket(isoDate: string, now = new Date()): number {
  return Math.max(0, nairobiDay(now) - nairobiDay(new Date(isoDate)));
}

export function isNewListing(isoDate: string, now = new Date()): boolean {
  return daysOnMarket(isoDate, now) < NEW_LISTING_DAYS;
}

export function relativeDays(isoDate: string, now = new Date()): string {
  const d = daysOnMarket(isoDate, now);
  if (d === 0) return "Today";
  if (d === 1) return "Yesterday";
  if (d < 7) return `${d} days ago`;
  if (d < 30) return `${Math.floor(d / 7)} week${d < 14 ? "" : "s"} ago`;
  return `${Math.floor(d / 30)} month${d < 60 ? "" : "s"} ago`;
}
