"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { assertAdmin } from "@/lib/admin/guard";
import { getSubmissions, listingIdFor } from "@/lib/admin/submissions";
import { readPublishForm, slugFor } from "@/lib/admin/publishInput";
import { notifySearchEngines } from "@/lib/indexnow";
import { nairobiToday } from "@/lib/format";
import { LIVE_BUCKET, SUBMITTED_BUCKET } from "@/lib/listingPhotos/rules";
import { getSupabaseAdmin } from "@/lib/supabase/server";

export type PublishState = { error?: string; slug?: string } | undefined;

const NOT_READY =
  "The database isn't ready for publishing yet. Run the SQL files in supabase/migrations first.";

/**
 * Turn a reviewed submission into a live listing. The listing is saved as a
 * draft and goes live only as the last step, once its photos and its review
 * record are in place, so a failure part-way never publishes half a listing.
 */
export async function publishSubmission(_prev: PublishState, form: FormData): Promise<PublishState> {
  await assertAdmin();
  const id = String(form.get("id") ?? "");
  const input = readPublishForm(form, nairobiToday());
  if ("error" in input) return input;

  const sb = getSupabaseAdmin();
  const submission = (await getSubmissions(id))?.[0];
  if (!sb || !submission) return { error: "We couldn't find that submission." };

  // Only this submission's own photos, in the order the lister chose.
  const photos = submission.photos.filter((p) => input.keep.includes(p.path));
  if (photos.length !== input.keep.length) return { error: "Some photos have changed. Reload the page and try again." };

  const listingId = listingIdFor(id);
  const slug = submission.listing?.slug ?? slugFor(input.row.title, id);

  const images: { url: string; alt: string }[] = [];
  await sb.storage.createBucket(LIVE_BUCKET, { public: true }); // no effect once it exists
  for (const [i, photo] of photos.entries()) {
    const target = `${listingId}/${photo.path.split("/")[1]}`;
    const { error } = await sb.storage
      .from(SUBMITTED_BUCKET)
      .copy(photo.path, target, { destinationBucket: LIVE_BUCKET });
    if (error && !/exist|duplicate/i.test(error.message)) {
      console.error("[publish] photo copy failed:", error.message);
      return { error: `Photo ${i + 1} couldn't be copied. Nothing was published. Please try again.` };
    }
    images.push({
      url: sb.storage.from(LIVE_BUCKET).getPublicUrl(target).data.publicUrl,
      alt: input.alts.get(photo.path) || photo.alt,
    });
  }

  const { error: saveError } = await sb.from("properties").upsert({
    id: listingId,
    slug,
    ...input.row,
    images,
    status: "draft",
    // Publishing again must not make an old listing look new.
    ...(submission.listing ? {} : { listed_on: nairobiToday() }),
  });
  if (saveError) {
    console.error("[publish] save failed:", saveError.message);
    return { error: "The listing couldn't be saved. Nothing was published." };
  }

  const { data: reviewed, error: readError } = await sb
    .from("verification_records")
    .select("id")
    .eq("property_id", listingId)
    .eq("kind", "basic_review")
    .eq("status", "completed")
    .limit(1);
  if (readError) return { error: NOT_READY };
  if (reviewed.length === 0) {
    const { error } = await sb.from("verification_records").insert({
      property_id: listingId,
      kind: "basic_review",
      status: "completed",
      checked_at: input.review.checkedAt,
      reviewer: input.review.reviewer,
      evidence_ref: input.review.evidence,
    });
    if (error) {
      console.error("[publish] review record failed:", error.message);
      return { error: "The review couldn't be recorded, so the listing is saved as a draft and isn't live." };
    }
  }

  const { error: liveError } = await sb.from("properties").update({ status: "active" }).eq("id", listingId);
  if (liveError) {
    console.error("[publish] going live failed:", liveError.message);
    return { error: "The listing is saved as a draft but couldn't go live. Please try again." };
  }
  await sb.from("leads").update({ status: "closed" }).eq("id", id);
  revalidatePath("/", "layout");
  after(() => notifySearchEngines([`/property/${slug}`, "/search"]));
  return { slug };
}

/** Take a listing off the site. Nothing is deleted. */
export async function withdrawListing(form: FormData): Promise<void> {
  await assertAdmin();
  const id = String(form.get("id") ?? "");
  const { error } = (await getSupabaseAdmin()
    ?.from("properties")
    .update({ status: "withdrawn" })
    .eq("id", listingIdFor(id))) ?? { error: null };
  if (error) throw new Error("The listing couldn't be taken down.");
  revalidatePath("/", "layout");
}
