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
import { SHARE_IMAGE, SITE_NAME, organizationJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";

// Self-hosted, optimised fonts (no render-blocking <link> to Google).
// All-sans type system: Poppins carries body AND display; JetBrains Mono for figures.
const poppins = Poppins({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700"], variable: "--font-poppins", display: "swap" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-jetbrains-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Pages give their own title; the brand is added once, here.
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description:
    "Property for sale and rent in Kenya. Our team reviews every listing before it goes live, and badges show which extra checks were done.",
  openGraph: { siteName: SITE_NAME, type: "website", locale: "en_KE", images: [SHARE_IMAGE] },
  twitter: { card: "summary_large_image", images: [SHARE_IMAGE] },
  // Proof of ownership for Google Search Console and Bing Webmaster Tools.
  // Unset values add no tag.
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined,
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
        <JsonLd data={organizationJsonLd(Object.values(socials).filter(Boolean))} />
        <LocaleProvider>
          <CompareProvider>
            <BookingProvider>
            <MotionProvider>
              {/* Skip link — keyboard-navigable (WCAG 2.2 AA) */}
              <a
                href="#main"
                className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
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
