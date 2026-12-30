import { describe, it, expect } from "vitest";
import { DEAL_COPY, dealFor, requiredDocumentsFor } from "./catalog";
import type { ListingIntent, PropertyType } from "@/lib/types";

const BUYING = /\b(buy|buyer|buying|purchase|seller|stamp duty|conveyanc|mortgage|transfer|title deed)\b/i;
const text = (type: PropertyType, intent: ListingIntent) =>
  JSON.stringify([
    requiredDocumentsFor({ type, intent }).map((d) => [d.label, d.description]),
    { ...DEAL_COPY[dealFor({ type, intent })] },
  ]).replace(/"(buyer|seller|coralstones)":/g, "");

describe("documents checklist wording", () => {
  it.each([
    ["apartment", "rent"],
    ["house", "rent"],
    ["apartment", "short_let"],
    ["venue", "short_let"],
  ] as const)("uses no buying language for a %s to %s", (type, intent) => {
    expect(text(type, intent)).not.toMatch(BUYING);
  });
  it("keeps the full purchase list for sales", () => {
    const keys = requiredDocumentsFor({ type: "land", intent: "sale" }).map((d) => d.key);
    expect(keys).toEqual(expect.arrayContaining(["title_deed", "land_search", "sale_agreement", "stamp_duty"]));
  });
  it("gives venues their own list, not a tenancy", () => {
    const keys = requiredDocumentsFor({ type: "venue", intent: "short_let" }).map((d) => d.key);
    expect(keys).toContain("venue_agreement");
    expect(keys).not.toContain("tenancy_agreement");
  });
});
