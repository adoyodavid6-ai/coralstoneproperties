import type { Metadata } from "next";
import { privateMeta } from "@/lib/seo";

export const metadata: Metadata = privateMeta("Saved homes");

export default function SavedLayout({ children }: { children: React.ReactNode }) {
  return children;
}
