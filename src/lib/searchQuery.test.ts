import { describe, it, expect } from "vitest";
import { parseQuery, countiesNear, NAIROBI_METRO } from "./searchQuery";
import {
  closestMatches, describeFilters, isCategoryOnly, relatedCategories, relaxOptions,
  searchProperties, suggestedSearches,
} from "./search";
import { ALL_PROPERTIES } from "./data/properties";

const KENYA = ALL_PROPERTIES.filter((p) => p.country === "Kenya" && p.status === "active");
const find = (q: string) => searchProperties({ q }, KENYA);

describe("parseQuery", () => {
  it.each([
    ["1 bed in Kilimani", { beds: 1, terms: ["kilimani"] }],
    ["3-bedroom house for sale", { beds: 3, intent: "sale" }],
    ["two bed flat to rent", { beds: 2, intent: "rent" }],
    ["4+ bed Karen", { beds: 4, bedsOrMore: true, terms: ["karen"] }],
    ["studio Westlands", { beds: 0, terms: ["westlands"] }],
    ["land near Nairobi", { near: "nairobi", terms: [] }],
    ["ardhi karibu na Nairobi", { near: "nairobi", terms: [] }],
    ["vyumba 3 Kilimani", { beds: 3, terms: ["kilimani"] }],
    ["airbnb in Westlands", { intent: "short_let", terms: ["westlands"] }],
  ])("reads %s", (q, expected) => {
    expect(parseQuery(q)).toMatchObject(expected);
  });
});

describe("nearby matching", () => {
  it("covers the whole Nairobi metro", () => {
    expect(countiesNear("nairobi", [])).toEqual(NAIROBI_METRO);
    expect(countiesNear("syokimau", [])).toEqual(NAIROBI_METRO);
  });
  it("finds the Kiambu and Syokimau plots for land near Nairobi", () => {
    const counties = find("land near Nairobi").map((p) => p.county);
    expect(counties).toContain("Kiambu");
    expect(counties).toContain("Machakos");
  });
  it("keeps plain Nairobi to Nairobi", () => {
    expect(find("land in Nairobi").every((p) => p.county === "Nairobi")).toBe(true);
  });
  it("lists the named place first", () => {
    expect(find("near Karen")[0].area).toBe("Karen");
  });
  it("does not invent a place it doesn't know", () => {
    expect(find("land near Atlantis")).toEqual([]);
  });
});

describe("free-text matching", () => {
  it("matches bedrooms exactly, not by chance letters", () => {
    expect(find("1 bed in Kilimani").map((p) => p.beds)).toEqual([1]);
    expect(find("3 bed in Kilimani")).toEqual([]);
  });
  it("finds an apartment in Westlands and the commercial plot", () => {
    expect(find("apartment in Westlands").length).toBeGreaterThan(0);
    expect(find("commercial plot").length).toBeGreaterThan(0);
  });
});

describe("when nothing matches", () => {
  it("keeps the place and relaxes the rest", () => {
    expect(closestMatches({ q: "3 bed in Kilimani" }, KENYA).every((p) => p.area === "Kilimani")).toBe(true);
  });
  it("only offers filters whose removal helps", () => {
    const options = relaxOptions({ intent: "sale", type: "commercial" }, KENYA);
    expect(options.map((o) => o.drop)).toEqual([["type"]]);
    expect(options[0].count).toBeGreaterThan(0);
  });
  it("points an empty category at ones with listings", () => {
    const related = relatedCategories({ type: "commercial" }, KENYA);
    expect(related[0].href).toBe("/search?type=land");
    expect(related.every((c) => c.count > 0)).toBe(true);
  });
  it("tells a category from a detailed search", () => {
    expect(isCategoryOnly({ type: "commercial", intent: "all" })).toBe(true);
    expect(isCategoryOnly({ type: "commercial", beds: 2 })).toBe(false);
    expect(isCategoryOnly({})).toBe(false);
  });
});

describe("wording", () => {
  it.each([
    [{ type: "apartment", intent: "rent", area: "Kilimani", county: "Nairobi" }, "Apartments to rent in Kilimani, Nairobi"],
    [{ type: "commercial" }, "Commercial property"],
    [{ intent: "short_let" }, "Short-lets"],
    [{}, null],
  ] as const)("describes %j", (f, text) => {
    expect(describeFilters(f)).toBe(text);
  });
});

describe("suggested searches", () => {
  it.each(["all", "sale", "rent", "short_let"] as const)("always return results for %s", (intent) => {
    for (const q of suggestedSearches(KENYA, intent, 10)) {
      expect(searchProperties({ q, intent }, KENYA).length, q).toBeGreaterThan(0);
    }
  });
  it("suggests nothing when there is nothing to find", () => {
    expect(suggestedSearches([])).toEqual([]);
  });
});
