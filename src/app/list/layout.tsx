import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";

// The page is a client component, which can't export metadata.
export const metadata: Metadata = pageMeta({
  title: "List your property",
  description:
    "List a house, apartment, land or commercial property in Kenya. Every listing gets a free review before it goes live.",
  path: "/list",
});

export default function ListLayout({ children }: { children: React.ReactNode }) {
  return children;
}
