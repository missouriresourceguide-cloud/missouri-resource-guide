import type { Metadata } from "next";
import { Suspense } from "react";
import { ReferralBrowser } from "@/components/ReferralBrowser";
import { getCategories, getCounties } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Referral list",
  description: "Print or copy the Missouri resources you have saved for a referral.",
  alternates: { canonical: "/referral" },
};

export default function ReferralPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <p className="text-sm font-bold tracking-wide text-clay uppercase">For caseworkers, Chafee specialists, CASA, hospital social workers, and school counselors</p>
      <h1 className="mt-2 font-serif text-4xl">Referral list</h1>
      <Suspense
        fallback={
          <>
            <p className="mt-3 text-muted">Resources you add stay in this browser until you clear them.</p>
            <p className="mt-6 text-sm font-bold" role="status">Loading your referral list…</p>
          </>
        }
      >
        <ReferralBrowser counties={getCounties()} categories={getCategories()} />
      </Suspense>
    </div>
  );
}
