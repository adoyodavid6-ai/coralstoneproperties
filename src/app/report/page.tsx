import type { Metadata } from "next";
import { ReportForm } from "@/components/report/ReportForm";
import { pageMeta } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Report a listing",
  description:
    "Tell us about a suspicious listing, a fake agent or a property scam. You can report without giving your name.",
  path: "/report",
});

export default async function ReportPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { listing } = await searchParams;
  const slug = typeof listing === "string" && /^[\w-]{1,200}$/.test(listing) ? listing : "";
  return <ReportForm listing={slug && `${SITE_URL}/property/${slug}`} />;
}
