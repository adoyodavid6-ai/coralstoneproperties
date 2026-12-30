import type { VerificationKind, VerifiedBadgeInfo } from "./types";

/**
 * Badge rules. Every badge is derived from a completed row in
 * `verification_records` (see supabase/migrations). Nothing else can produce
 * one: the legacy `verified` JSON on properties and agents is ignored.
 *
 * `basic_review` is the free human review every listing gets before
 * publication. It is shown as "Reviewed" and is NOT a verified badge.
 */
export type RecordKind = VerificationKind | "basic_review";

/** The only columns the public key may read. Reviewer and evidence stay private. */
export interface PublicVerificationRecord {
  property_id: string | null;
  agent_id: string | null;
  kind: RecordKind;
  /** ISO date the check was completed. */
  checked_at: string | null;
}

const PROPERTY_KINDS: VerificationKind[] = ["listing", "title"];
const AGENT_KINDS: VerificationKind[] = ["agent", "agency", "developer"];

/** Latest usable date per kind. Undated, malformed or future checks don't count. */
function latestByKind(records: PublicVerificationRecord[], now: Date): Map<RecordKind, string> {
  const out = new Map<RecordKind, string>();
  for (const r of records) {
    const time = r.checked_at ? new Date(r.checked_at).getTime() : NaN;
    if (!r.checked_at || Number.isNaN(time) || time > now.getTime()) continue;
    const current = out.get(r.kind);
    if (!current || r.checked_at > current) out.set(r.kind, r.checked_at);
  }
  return out;
}

function pick(latest: Map<RecordKind, string>, kinds: VerificationKind[]): VerifiedBadgeInfo[] {
  return kinds.flatMap((kind) => {
    const verifiedOn = latest.get(kind);
    return verifiedOn ? [{ kind, verifiedOn }] : [];
  });
}

export function agentBadges(
  agentId: string,
  records: PublicVerificationRecord[],
  now = new Date(),
): VerifiedBadgeInfo[] {
  return pick(latestByKind(records.filter((r) => r.agent_id === agentId), now), AGENT_KINDS);
}

export function listingVerification(
  listing: { id: string; photoCount: number },
  records: PublicVerificationRecord[],
  now = new Date(),
): { reviewedOn?: string; badges: VerifiedBadgeInfo[] } {
  const latest = latestByKind(records.filter((r) => r.property_id === listing.id), now);
  const badges = pick(latest, PROPERTY_KINDS).filter(
    // "Listing verified" vouches for the photos, so it can't exist without one.
    (b) => b.kind !== "listing" || listing.photoCount > 0,
  );
  return { reviewedOn: latest.get("basic_review"), badges };
}
