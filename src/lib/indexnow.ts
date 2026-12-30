import { SITE_URL } from "@/lib/site";

/**
 * Tells Bing, Yandex and other IndexNow search engines that a page changed, so
 * a new listing can be found within hours. Google doesn't use it and reads the
 * sitemap instead. The key is public by design: it must match the file
 * `public/<key>.txt`, which proves we own the site.
 */
export const INDEXNOW_KEY = "7c1e0b5f4a9d4e2f8b36d0a7c95e41f2";

/** Never throws: a search engine being down must not stop a listing going live. */
export async function notifySearchEngines(paths: string[]): Promise<void> {
  if (process.env.VERCEL_ENV !== "production") return;
  try {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: new URL(SITE_URL).host,
        key: INDEXNOW_KEY,
        keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
        urlList: paths.map((p) => `${SITE_URL}${p}`),
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.error("[indexnow] refused:", res.status);
  } catch (e) {
    console.error("[indexnow] failed:", e instanceof Error ? e.message : e);
  }
}
