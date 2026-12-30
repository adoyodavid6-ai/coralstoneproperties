import type { Metadata } from "next";
import { privateMeta } from "@/lib/seo";

export const metadata: Metadata = privateMeta("My trips");

export default function BookingsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
