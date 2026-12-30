import Link from "next/link";
import { Panel } from "@/components/admin/ui";
import { getSubmissions } from "@/lib/admin/submissions";
import { MIN_PHOTOS } from "@/lib/listingPhotos/rules";

export const dynamic = "force-dynamic";

export default async function AdminSubmissions() {
  const submissions = await getSubmissions();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-primary">Submissions</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Properties sent through the List a property form. Open one to review it and publish it.
        </p>
      </div>
      <Panel title="Waiting and published">
        {submissions === null ? (
          <p className="text-sm text-ink-soft">Submissions can&apos;t be read. Check that Supabase is connected.</p>
        ) : submissions.length === 0 ? (
          <p className="text-sm text-ink-soft">No one has sent a property yet.</p>
        ) : (
          <ul className="divide-y divide-line">
            {submissions.map((s) => (
              <li key={s.id}>
                <Link href={`/admin/submissions/${s.id}`} className="flex flex-wrap items-center justify-between gap-2 py-3 hover:text-accent">
                  <span>
                    <span className="block font-medium text-primary">{s.title}</span>
                    <span className="text-xs text-ink-soft">
                      {s.name} · {s.details.city} · {s.createdAt.slice(0, 10)}
                    </span>
                  </span>
                  <span className="text-xs font-semibold text-ink-soft">
                    {s.listing?.status === "active"
                      ? "Live"
                      : `${s.photos.length} of ${MIN_PHOTOS} photos${s.listing ? ` · ${s.listing.status}` : ""}`}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
