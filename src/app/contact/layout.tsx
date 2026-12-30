import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";

// The page is a client component, which can't export metadata.
export const metadata: Metadata = pageMeta({
  title: "Contact us",
  description:
    "Ask about a listing, get help with verification or your account, or send a data request. Message our team or email us directly.",
  path: "/contact",
});

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
