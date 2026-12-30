"use server";

import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import sharp from "sharp";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { isUuid, MAX_PHOTOS, SUBMITTED_BUCKET } from "./rules";

export type PhotoUpload = { ok: true; path: string } | { ok: false; error: string };

const HOUR = 3_600_000;
const uploads = new Map<string, number[]>();

/** First-line limit on anonymous uploads, per visitor and per server instance. */
function allowed(key: string): boolean {
  const now = Date.now();
  const recent = (uploads.get(key) ?? []).filter((t) => now - t < HOUR);
  if (recent.length >= MAX_PHOTOS * 3) return false;
  uploads.set(key, [...recent, now]);
  if (uploads.size > 5_000) {
    for (const [k, v] of uploads) if (v.every((t) => now - t >= HOUR)) uploads.delete(k);
  }
  return true;
}

/**
 * Store one photo from the listing form in the private submissions bucket.
 * The picture is decoded and re-saved here, so only a real image gets through
 * and hidden data, such as where it was taken, is removed.
 */
export async function uploadListingPhoto(formData: FormData): Promise<PhotoUpload> {
  const submission = String(formData.get("submission") ?? "");
  const file = formData.get("file");
  if (!isUuid(submission) || !(file instanceof File) || file.size === 0) {
    return { ok: false, error: "Choose a photo to upload." };
  }

  const sb = getSupabaseAdmin();
  if (!sb) return { ok: false, error: "Photo upload isn't available just now. You can send photos to our team later." };

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (!allowed(ip)) return { ok: false, error: "That's a lot of photos. Please try again in an hour." };

  let jpeg: Buffer;
  try {
    jpeg = await sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 50_000_000 })
      .rotate()
      .resize(2000, 2000, { fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer();
  } catch {
    return { ok: false, error: "We couldn't read that file. Please use a JPG, PNG or WebP photo." };
  }

  const { data: existing } = await sb.storage.from(SUBMITTED_BUCKET).list(submission, { limit: MAX_PHOTOS + 1 });
  if ((existing?.length ?? 0) >= MAX_PHOTOS) {
    return { ok: false, error: `You can add up to ${MAX_PHOTOS} photos.` };
  }

  const path = `${submission}/${randomUUID()}.jpg`;
  const save = () => sb.storage.from(SUBMITTED_BUCKET).upload(path, jpeg, { contentType: "image/jpeg" });
  let { error } = await save();
  if (error && /bucket/i.test(error.message)) {
    await sb.storage.createBucket(SUBMITTED_BUCKET, { public: false });
    ({ error } = await save());
  }
  if (error) {
    console.error("[listing-photos] upload failed:", error.message);
    return { ok: false, error: "That photo didn't upload. Please try again." };
  }
  return { ok: true, path };
}

/** Take back a photo the lister removed before submitting. */
export async function removeListingPhoto(submission: string, path: string): Promise<void> {
  if (!isUuid(submission) || !path.startsWith(`${submission}/`) || path.includes("..")) return;
  await getSupabaseAdmin()?.storage.from(SUBMITTED_BUCKET).remove([path]);
}
