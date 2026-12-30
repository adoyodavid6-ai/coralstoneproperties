import type { Metadata } from "next";
import { privateMeta } from "@/lib/seo";

export const metadata: Metadata = privateMeta("Compare properties");

export default function CompareLayout({ children }: { children: React.ReactNode }) {
  return children;
}
