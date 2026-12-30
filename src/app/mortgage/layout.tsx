import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";

// The page is a client component, which can't export metadata.
export const metadata: Metadata = pageMeta({
  title: "Mortgage calculator for Kenya",
  description:
    "Work out monthly repayments, the deposit you need and what you can afford for a home in Kenya.",
  path: "/mortgage",
});

export default function MortgageLayout({ children }: { children: React.ReactNode }) {
  return children;
}
