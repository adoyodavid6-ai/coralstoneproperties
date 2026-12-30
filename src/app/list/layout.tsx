import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";

// The page is a client component, which can't export metadata.
export const metadata: Metadata = pageMeta({
  title: "Sell or rent out your property in Kenya: list for free",
  description:
    "List a house, apartment, land or commercial property in Kenya. Every listing gets a free review before it goes live.",
  path: "/list",
});

export default function ListLayout({ children }: { children: React.ReactNode }) {
  return children;
}
