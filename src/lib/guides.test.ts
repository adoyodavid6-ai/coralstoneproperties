import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GUIDES, getGuide } from "./guides";
import { INDEXNOW_KEY } from "./indexnow";

describe("guides", () => {
  it("has unique addresses, titles and descriptions that fit a search result", () => {
    for (const key of ["slug", "title", "description"] as const)
      expect(new Set(GUIDES.map((g) => g[key])).size).toBe(GUIDES.length);
    for (const g of GUIDES) expect(g.description.length, g.slug).toBeLessThanOrEqual(160);
  });
  it("names its sources and links only to guides that exist", () => {
    for (const g of GUIDES) {
      expect(g.sources.length, g.slug).toBeGreaterThan(0);
      for (const r of g.related) expect(getGuide(r), `${g.slug} -> ${r}`).toBeDefined();
      expect(g.related).not.toContain(g.slug);
    }
  });
  it("adds up its worked examples", () => {
    const num = (s: string) => Number(s.replace(/,/g, ""));
    const totals = GUIDES.flatMap((g) => g.sections).filter((s) => s.table?.rows.at(-1)?.[0].startsWith("Total"));
    expect(totals).toHaveLength(2);
    for (const { table } of totals) {
      const amounts = table!.rows.map((r) => num(r[1]));
      expect(amounts.slice(0, -1).reduce((a, b) => a + b)).toBe(amounts.at(-1));
    }
  });
});

it("publishes the IndexNow key at the address search engines check", () => {
  const file = `public/${INDEXNOW_KEY}.txt`;
  expect(existsSync(file) && readFileSync(file, "utf8")).toBe(INDEXNOW_KEY);
});
