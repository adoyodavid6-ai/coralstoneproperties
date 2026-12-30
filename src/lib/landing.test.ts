import { describe, expect, it } from "vitest";
import { ALL_PROPERTIES } from "./data/properties";
import { landingPages, landingSummary } from "./landing";
import type { Property } from "./types";

const flat = (id: string, over: Partial<Property> = {}): Property => ({
  ...ALL_PROPERTIES[0], id, slug: id, type: "apartment", intent: "rent", county: "Nairobi", area: "Kilimani",
  price: 60000, currency: "KES", pricePeriod: "month", beds: 2, ...over,
});

describe("area pages", () => {
  it("needs three matching listings", () => {
    expect(landingPages([])).toEqual([]);
    expect(landingPages([flat("a"), flat("b")])).toEqual([]);
    expect(landingPages([flat("a"), flat("b"), flat("c", { intent: "sale" })])).toEqual([]);
  });
  it("makes one page, not two, when the area holds the whole county's matches", () => {
    const pages = landingPages([flat("a"), flat("b"), flat("c")]);
    expect(pages.map((p) => p.slug)).toEqual(["apartments-to-rent-in-kilimani"]);
    expect(pages[0].heading).toBe("Apartments to rent in Kilimani, Nairobi");
  });
  it("adds the county page once it says something more", () => {
    const pages = landingPages([flat("a"), flat("b"), flat("c"), flat("d", { area: "Karen" })]);
    expect(pages.map((p) => p.slug).sort()).toEqual(["apartments-to-rent-in-kilimani", "apartments-to-rent-in-nairobi"]);
  });
  it("counts a listing once when its area and county share a name", () => {
    const m = { county: "Kisumu", area: "Kisumu" };
    expect(landingPages([flat("a", m), flat("b", m)])).toEqual([]);
    expect(landingPages([flat("a", m), flat("b", m), flat("c", m)])).toHaveLength(1);
  });
  it("describes prices only when they compare", () => {
    const [same] = landingPages([flat("a"), flat("b", { price: 90000, beds: 3 }), flat("c")]);
    expect(landingSummary(same)).toBe("3 listings, each reviewed by our team before it went live. Asking prices run from KSh 60,000 to KSh 90,000 a month. Sizes run from 2 to 3 bedrooms.");
    const [mixed] = landingPages([flat("a"), flat("b", { currency: "USD" }), flat("c")]);
    expect(landingSummary(mixed)).not.toContain("price");
  });
});
