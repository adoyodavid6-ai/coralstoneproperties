import Link from "next/link";
import { notFound } from "next/navigation";
import { Panel } from "@/components/admin/ui";
import { PublishForm } from "@/components/admin/PublishForm";
import { getSubmissions, previewUrls } from "@/lib/admin/submissions";
import { withdrawListing } from "@/lib/admin/submissionActions";
import { nairobiToday } from "@/lib/format";
import { isUuid } from "@/lib/listingPhotos/rules";

export const dynamic = "force-dynamic";

export default async function AdminSubmission({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const submission = isUuid(id) ? (await getSubmissions(id))?.[0] : undefined;
  if (!submission) notFound();
  const urls = await previewUrls(submission.photos);
  const live = submission.listing?.status === "active";

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/submissions" className="text-sm font-medium text-accent">
          ← All submissions
        </Link>
        <h1 className="mt-2 font-serif text-2xl font-semibold text-primary">{submission.title}</h1>
        <p className="mt-1 text-sm text-ink-soft">
          From {submission.name} ({submission.details.ownerType}), {submission.phone}, {submission.email}.{" "}
          {submission.consentedAt
            ? `Confirmed they may list it on ${submission.consentedAt.slice(0, 10)}.`
            : "No permission recorded. Ask for it before publishing."}
        </p>
      </div>

      {live && submission.listing && (
        <Panel title="This listing is live">
          <div className="flex flex-wrap items-center gap-4">
            <Link href={`/property/${submission.listing.slug}`} className="text-sm font-semibold text-accent underline">
              View it on the site
            </Link>
            <form action={withdrawListing}>
              <input type="hidden" name="id" value={submission.id} />
              <button type="submit" className="rounded-full border border-danger/40 px-4 py-2 text-sm font-medium text-danger">
                Take it down
              </button>
            </form>
          </div>
        </Panel>
      )}

      <Panel title={live ? "Update and publish again" : "Review and publish"}>
        <PublishForm
          submission={submission}
          today={nairobiToday()}
          photos={submission.photos.map((p) => ({ ...p, url: urls.get(p.path) ?? "" }))}
        />
      </Panel>
    </div>
  );
}
