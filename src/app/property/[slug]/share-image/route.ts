import sharp from "sharp";
import { getListingBySlug } from "@/lib/data/listings";
import { listingPhotos } from "@/lib/media";
import { SITE_URL } from "@/lib/site";
import { SHARE_IMAGE } from "@/lib/seo";

/**
 * The picture shown when a listing is shared: its lead photo, cropped to
 * 1200×630 and small enough for WhatsApp. Any problem falls back to the
 * branded card, so a share never shows a broken image.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const property = await getListingBySlug(slug);
  const photo = property && listingPhotos(property)[0];
  const fallback = () => Response.redirect(`${SITE_URL}${SHARE_IMAGE.url}`, 302);
  if (!photo) return fallback();

  try {
    const res = await fetch(new URL(photo.src, SITE_URL), { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return fallback();
    const jpeg = await sharp(Buffer.from(await res.arrayBuffer()))
      .rotate()
      .resize(1200, 630, { fit: "cover", position: "attention" })
      .jpeg({ quality: 78, mozjpeg: true })
      .toBuffer();
    return new Response(new Uint8Array(jpeg), {
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "public, max-age=3600, s-maxage=86400",
      },
    });
  } catch (err) {
    console.error("[share-image] could not build the picture:", err);
    return fallback();
  }
}
