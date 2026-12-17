import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CategoryBoard } from "@/components/CategoryBoard";
import { FilterBar } from "@/components/FilterBar";
import { ResourcesBrowser } from "@/components/ResourcesBrowser";
import { getCategories, getCounties, getProfiles } from "@/lib/catalog";
import { EMPTY_FILTERS, searchDirectory } from "@/lib/filters";

export const metadata: Metadata = {
  title: "Find Resources",
  description: "Find community resources in all 114 Missouri counties and St. Louis City.",
  alternates: { canonical: "/resources" },
};

/** The page with no county, search, or filter chosen. Also the fallback while the browser reads the query string. */
function ResourcesStart() {
  const filters = EMPTY_FILTERS;
  const counties = getCounties();
  const categories = getCategories();
  const counted = searchDirectory(getProfiles(), filters, counties, categories);
  return (
    <div className="mx-auto max-w-6xl px-4 py-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl text-[#083a7d] md:text-4xl">Find resources</h1>
          <p className="mt-1 hidden max-w-2xl text-sm text-muted md:block">
            Pick a county to see color-coded needs and the list for that place.
          </p>
        </div>
      </div>
      <div className="mt-3">
        <FilterBar filters={filters} counties={counties} />
      </div>
      <div className="mt-3">
        <CategoryBoard categories={categories} profiles={counted.matches} filters={filters} />
      </div>
      <div className="mt-6 rounded-3xl border border-line bg-white p-5">
        <h2 className="font-serif text-2xl">Choose a county or search to see resources</h2>
        <p className="mt-2 text-sm">
          Pick a county or St. Louis City in the filters above, type a keyword, or choose a category.
          You can also{" "}
          <Link href="/counties" className="font-bold text-[#0c4da2] underline">browse all counties and St. Louis City</Link>.
        </p>
      </div>
    </div>
  );
}

export default function ResourcesPage() {
  const start = <ResourcesStart />;
  return (
    <Suspense fallback={start}>
      <ResourcesBrowser counties={getCounties()} categories={getCategories()} initial={start} />
    </Suspense>
  );
}
