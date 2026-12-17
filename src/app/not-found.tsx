import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
  description: "That page is not in the Missouri Resource Guide. Try a county, a category, or a keyword search.",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="font-serif text-4xl">That page is not in the guide</h1>
      <p className="mt-3 text-muted">Try a county, a category, or a keyword search.</p>
      <Link href="/" className="mt-6 inline-flex min-h-11 items-center font-bold underline">Back to the start</Link>
    </div>
  );
}
