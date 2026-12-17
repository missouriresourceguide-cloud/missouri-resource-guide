import type { Metadata } from "next";
import Script from "next/script";
import { Atkinson_Hyperlegible, Fraunces } from "next/font/google";
import { CrisisBar } from "@/components/CrisisBar";
import { ReferralProvider } from "@/components/ReferralProvider";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { getCategories, getCounties } from "@/lib/catalog";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const sans = Atkinson_Hyperlegible({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-atkins",
  display: "swap",
});

const serif = Fraunces({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`}>
      <body className="min-h-screen font-sans antialiased">
        <a className="skip-link" href="#main">Skip to content</a>
        <ReferralProvider>
          <CrisisBar />
          <SiteHeader categories={getCategories()} counties={getCounties()} />
          <main id="main">{children}</main>
          <SiteFooter />
        </ReferralProvider>
        <Script
          defer
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon='{"token": "f576037c2af6447d8eca470f691b5318"}'
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
