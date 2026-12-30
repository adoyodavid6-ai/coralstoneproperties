import "server-only";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { cleanPhotos, SUBMITTED_BUCKET, type SubmittedPhoto } from "@/lib/listingPhotos/rules";

/** One "List a property" submission, as saved by the public form. */
export type Submission = {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  phone: string;
  title: string;
  description: string;
  details: Record<string, string>;
  consentedAt: string | null;
  photos: SubmittedPhoto[];
  /** The listing made from it, once published. */
  listing: { slug: string; status: string } | null;
};

/** The listing a submission becomes. One each, so publishing twice can't duplicate it. */
export const listingIdFor = (submissionId: string) => `sub_${submissionId}`;

export async function getSubmissions(id?: string): Promise<Submission[] | null> {
  const sb = getSupabaseAdmin();
  if (!sb) return null;
  let query = sb.from("leads").select("*").eq("kind", "listing").order("created_at", { ascending: false }).limit(100);
  if (id) query = query.eq("id", id);
  const { data, error } = await query;
  if (error) {
    console.error("[submissions] read failed:", error.message);
    return null;
  }
  const rows = data ?? [];
  const { data: made } = await sb
    .from("properties")
    .select("id, slug, status")
    .in("id", rows.map((r) => listingIdFor(r.id)));
  const listings = new Map((made ?? []).map((m) => [m.id, { slug: m.slug, status: m.status }]));

  return rows.map((r) => ({
    id: r.id,
    createdAt: r.created_at,
    name: r.name ?? "",
    email: r.email ?? "",
    phone: r.phone ?? "",
    title: r.subject ?? "",
    description: r.message ?? "",
    details: (r.details ?? {}) as Record<string, string>,
    consentedAt: typeof r.details?.consentedAt === "string" ? r.details.consentedAt : null,
    photos: cleanPhotos(r.details?.photos),
    listing: listings.get(listingIdFor(r.id)) ?? null,
  }));
}

/** Short-lived links for looking at photos that aren't public yet. */
export async function previewUrls(photos: SubmittedPhoto[]): Promise<Map<string, string>> {
  const sb = getSupabaseAdmin();
  if (!sb || photos.length === 0) return new Map();
  const { data } = await sb.storage.from(SUBMITTED_BUCKET).createSignedUrls(photos.map((p) => p.path), 3600);
  return new Map((data ?? []).flatMap((d) => (d.path && d.signedUrl ? [[d.path, d.signedUrl]] : [])));
}
