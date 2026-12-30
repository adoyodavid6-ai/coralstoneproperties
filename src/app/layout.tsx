import type { Metadata } from "next";
import { Poppins, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { LocaleProvider } from "@/lib/i18n/LocaleProvider";
import { CompareProvider } from "@/lib/compare/CompareProvider";
import { BookingProvider } from "@/lib/booking/BookingProvider";
import { MotionProvider } from "@/lib/motion/MotionProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { getSocialLinks } from "@/lib/siteSettings";
import { CompareBar } from "@/components/ui/CompareBar";
import { CookieConsent } from "@/components/layout/CookieConsent";
import { ChatWidget } from "@/components/chat/ChatWidget";
import { SITE_URL } from "@/lib/site";

// Self-hosted, optimised fonts (no render-blocking <link> to Google).
// All-sans type system: Poppins carries body AND display; JetBrains Mono for figures.
const poppins = Poppins({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700"], variable: "--font-poppins", display: "swap" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-jetbrains-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "CoralStones Properties Listings — East Africa's trust-first property portal",
    template: "%s · CoralStones Properties Listings",
  },
  description:
    "Buy, rent, and invest with confidence across East Africa. Our team reviews every listing on CoralStones Properties Listings before it goes live, and badges show which extra checks were done.",
  keywords: [
    "East Africa property",
    "reviewed listings",
    "houses for sale Nairobi",
    "apartments to rent Mombasa",
    "property for sale Kisumu",
    "houses for sale Nakuru",
    "off-plan East Africa",
  ],
  openGraph: {
    title: "CoralStones Properties Listings",
    description:
      "East Africa's trust-first property portal. Every listing is reviewed before it goes live — launching in Kenya.",
    type: "website",
    siteName: "CoralStones Properties Listings",
    locale: "en_KE",
  },
  twitter: {
    card: "summary_large_image",
    title: "CoralStones Properties Listings",
    description:
      "East Africa's trust-first property portal. Every listing is reviewed before it goes live — launching in Kenya.",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const socials = await getSocialLinks();
  return (
    <html
      lang="en"
      className={`${poppins.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-surface text-ink antialiased">
        <LocaleProvider>
          <CompareProvider>
            <BookingProvider>
            <MotionProvider>
              {/* Skip link — keyboard-navigable (WCAG 2.2 AA) */}
              <a
                href="#main"
                className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-ink-black"
              >
                Skip to content
              </a>
              <Header />
              <main id="main" className="flex-1">
                {children}
              </main>
              <Footer socials={socials} />
              <CompareBar />
            </MotionProvider>
            </BookingProvider>
          </CompareProvider>
        </LocaleProvider>
        <ChatWidget />
        <CookieConsent />
      </body>
    </html>
  );
}
