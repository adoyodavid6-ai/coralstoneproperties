import { describe, expect, it } from "vitest";
import { readPublishForm, slugFor } from "./publishInput";

function form(over: Record<string, string | null> = {}, photos = 5) {
  const f = new FormData();
  const base: Record<string, string | null> = {
    title: "Test flat", type: "apartment", intent: "rent", price: "85,000", county: "Nairobi", area: "Kilimani",
    description: "A test.", location: "-1.29, 36.78", beds: "2", reviewer: "A reviewer", evidence: "Folder 1",
    checkedAt: "2026-12-30", consent: "on", priceConfirmed: "on", photosGenuine: "on", ...over,
  };
  for (const [k, v] of Object.entries(base)) if (v !== null) f.set(k, v);
  for (let i = 0; i < photos; i++) f.append("photo", `p${i}`);
  return f;
}
const read = (...a: Parameters<typeof form>) => readPublishForm(form(...a), "2026-12-30");

describe("publishing a listing", () => {
  it("accepts a complete listing and works out how rent is charged", () => {
    expect(read()).toMatchObject({ row: { price: 85000, price_period: "month", beds: 2, baths: null, lat: -1.29, lng: 36.78 } });
  });
  it("needs five approved photos", () => {
    expect(read({}, 4)).toEqual({ error: "Approve at least 5 photos." });
  });
  it("needs a recorded review and every check ticked", () => {
    const bad: Record<string, string | null>[] = [{ reviewer: "" }, { evidence: "" }, { checkedAt: "2027-01-01" }, { consent: null }, { priceConfirmed: null }, { photosGenuine: null }];
    for (const over of bad) expect(read(over)).toHaveProperty("error");
  });
  it("shows only the neighbourhood, never the exact spot", () => {
    expect(read({ location: "-1.279312, 36.766278" })).toMatchObject({ row: { lat: -1.28, lng: 36.77 } });
  });
  it("rejects missing prices and swapped or missing map locations", () => {
    const bad: Record<string, string | null>[] = [{ price: "" }, { price: "ask" }, { price: "0" }, { location: "" }, { location: "36.78, -1.29" }, { location: "0, 0" }];
    for (const over of bad) expect(read(over)).toHaveProperty("error");
  });
  it("makes a readable, unique address", () => {
    expect(slugFor("2-Bed Flat, Kilimani!", "ab12cd34-0000-4000-8000-000000000000")).toBe("2-bed-flat-kilimani-ab12cd");
  });
});
