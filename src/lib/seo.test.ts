import { describe, expect, it } from "vitest";
import { breadcrumbJsonLd, listingJsonLd, searchCanonical } from "./seo";
import { ALL_PROPERTIES } from "./data/properties";

describe("searchCanonical", () => {
  it("indexes only the plain page and category pages", () => {
    expect(searchCanonical({})).toBe("/search");
    expect(searchCanonical({ intent: "rent" })).toBe("/search?intent=rent");
    expect(searchCanonical({ type: "land", intent: "sale" })).toBe("/search?intent=sale&type=land");
  });
  it("gives each page of results its own address, and page 1 the plain one", () => {
    expect(searchCanonical({ intent: "rent", page: "1" })).toBe("/search?intent=rent");
    expect(searchCanonical({ intent: "rent", page: "2" })).toBe("/search?intent=rent&page=2");
  });
  it("keeps filtered and invalid searches out", () => {
    for (const sp of [
      { q: "karen" }, { intent: "rent", maxPrice: "5" }, { county: "Nairobi" },
      { type: ["land", "house"] }, { intent: "all" }, { type: "castle" }, { page: "x" },
    ]) expect(searchCanonical(sp)).toBeNull();
  });
});

describe("structured data", () => {
  const base = ALL_PROPERTIES[0];
  it("puts the area in the locality and the county in the region", () => {
    const ld = listingJsonLd({ ...base, area: "Karen", county: "Nairobi" });
    expect(ld["@type"]).toBe("RealEstateListing");
    expect(ld.about.address).toMatchObject({ addressLocality: "Karen", addressRegion: "Nairobi" });
  });
  it("never offers a stock sample photo as the listing's picture", () => {
    expect(listingJsonLd(base)).not.toHaveProperty("image");
  });
  it("says how often rent is charged", () => {
    const ld = listingJsonLd({ ...base, intent: "rent", pricePeriod: "month" });
    expect(ld.offers).toMatchObject({ priceSpecification: { unitCode: "MON" } });
  });
  it("numbers breadcrumbs from one", () => {
    expect(breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "x" }]).itemListElement.map((i) => i.position)).toEqual([1, 2]);
  });
});
