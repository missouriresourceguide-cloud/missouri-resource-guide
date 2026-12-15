import type { Metadata } from "next";
import { Atkinson_Hyperlegible, Fraunces } from "next/font/google";
import { CrisisBar } from "@/components/CrisisBar";
import { ReferralProvider } from "@/components/ReferralProvider";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { getCategories, getCounties } from "@/lib/catalog";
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
  title: {
    default: "Missouri Resource Guide",
    template: "%s · Missouri Resource Guide",
  },
  description:
    "Find community resources in all 114 Missouri counties and St. Louis City. Search by need, county, and plain language, then build a referral list.",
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
      </body>
    </html>
  );
}
