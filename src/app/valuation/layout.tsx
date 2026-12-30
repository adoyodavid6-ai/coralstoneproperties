import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";

// The page is a client component, which can't export metadata.
export const metadata: Metadata = pageMeta({
  title: "Free property valuation in Kenya",
  description:
    "Tell us about your property in Kenya and our team will reply with an indicative value.",
  path: "/valuation",
});

export default function ValuationLayout({ children }: { children: React.ReactNode }) {
  return children;
}
