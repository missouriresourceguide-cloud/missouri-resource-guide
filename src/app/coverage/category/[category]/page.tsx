import type { Metadata } from "next";
import { CoverageView } from "@/components/CoverageView";
import { getCategories } from "@/lib/catalog";

export const dynamicParams = false;

/**
 * Pre-rendered copies of /coverage with a category selected (?category=<id>).
 * Middleware rewrites those query URLs here so /coverage can stay static and cacheable.
 */
export function generateStaticParams() {
  return getCategories().map((category) => ({ category: category.id }));
}

export const metadata: Metadata = {
  title: "Coverage",
  description: "See which Missouri counties have local and regional listings for each kind of help.",
  alternates: { canonical: "/coverage" },
  robots: { index: false, follow: true },
};

export default async function CoverageCategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  return <CoverageView categoryParam={category} />;
}
