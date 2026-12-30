import { describe, it, expect } from "vitest";
import {
  agentBadges,
  listingVerification,
  type PublicVerificationRecord,
  type RecordKind,
} from "./verification";

const NOW = new Date("2026-12-30T12:00:00Z");
const rec = (kind: RecordKind, over: Partial<PublicVerificationRecord> = {}): PublicVerificationRecord => ({
  property_id: "p1",
  agent_id: null,
  kind,
  checked_at: "2026-12-01",
  ...over,
});
const kinds = (records: PublicVerificationRecord[], photoCount = 5) =>
  listingVerification({ id: "p1", photoCount }, records, NOW).badges.map((b) => b.kind);

describe("listing badges", () => {
  it("shows nothing without a record", () => {
    expect(listingVerification({ id: "p1", photoCount: 5 }, [], NOW)).toEqual({ badges: [] });
  });
  it("treats a basic review as Reviewed, never as a badge", () => {
    const r = listingVerification({ id: "p1", photoCount: 5 }, [rec("basic_review")], NOW);
    expect(r).toEqual({ reviewedOn: "2026-12-01", badges: [] });
  });
  it("withholds Listing verified when there are no photos", () => {
    expect(kinds([rec("listing")], 0)).toEqual([]);
    expect(kinds([rec("listing")], 1)).toEqual(["listing"]);
  });
  it("ignores another listing's record", () => {
    expect(kinds([rec("title", { property_id: "p2" })])).toEqual([]);
  });
  it("ignores undated, malformed and future checks", () => {
    for (const checked_at of [null, "soon", "2027-01-15"]) {
      expect(kinds([rec("title", { checked_at })])).toEqual([]);
    }
  });
  it("uses the most recent check date", () => {
    const { badges } = listingVerification(
      { id: "p1", photoCount: 1 },
      [rec("title", { checked_at: "2026-11-01" }), rec("title", { checked_at: "2026-12-20" })],
      NOW,
    );
    expect(badges).toEqual([{ kind: "title", verifiedOn: "2026-12-20" }]);
  });
  it("never lets a listing record grant an agent badge", () => {
    expect(kinds([rec("agent")])).toEqual([]);
  });
});

describe("agent badges", () => {
  it("come only from that agent's records", () => {
    const records = [
      rec("agent", { property_id: null, agent_id: "a1" }),
      rec("agency", { property_id: null, agent_id: "a2" }),
    ];
    expect(agentBadges("a1", records, NOW).map((b) => b.kind)).toEqual(["agent"]);
  });
});
