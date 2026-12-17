import type { Metadata } from "next";
import Link from "next/link";
import { CategoryBoard } from "@/components/CategoryBoard";
import { FilterBar } from "@/components/FilterBar";
import { QuickExit } from "@/components/QuickExit";
import { ResourceCard } from "@/components/ResourceCard";
import { getCategories, getCounties, getCounty, getProfiles } from "@/lib/catalog";
import { filtersToQuery, parseFilters, searchDirectory, sensitiveView } from "@/lib/filters";
import { countyLabel } from "@/lib/site";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const filters = parseFilters(await searchParams);
  const county = filters.county ? getCounty(filters.county) : undefined;
  if (filters.q) {
    return {
      title: county ? `Search ${county.name}` : "Search resources",
      description: county
        ? `Search results for community resources in ${county.name}.`
        : "Search community resources across Missouri by keyword.",
    };
  }
  return {
    title: county ? `${county.name} resources` : "Find Resources",
    description: county
      ? `Community resources in ${county.name}, including local, regional, statewide, and federal programs.`
      : "Find community resources in all 114 Missouri counties and St. Louis City.",
  };
}

export default async function ResourcesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = parseFilters(await searchParams);
  const counties = getCounties();
  const categories = getCategories();
  const profiles = getProfiles();
  const result = searchDirectory(profiles, filters, counties, categories);
  const counted = searchDirectory(profiles, { ...filters, category: "", subcategory: "" }, counties, categories);
  const county = filters.county ? getCounty(filters.county) : undefined;
  const showExit = sensitiveView(filters, result.matches);
  const place = county ? county.name : "Missouri";
  const hasSelection = Boolean(
    filters.q || filters.county || filters.category || filters.subcategory || filters.urgent || filters.scope !== "all",
  );
  return (
    <div className="mx-auto max-w-6xl px-4 py-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl text-[#083a7d] md:text-4xl">{county ? `${county.name} resources` : "Find resources"}</h1>
          <p className="mt-1 hidden max-w-2xl text-sm text-muted md:block">
            {county
              ? `Local and regional programs that include ${county.name} are listed with statewide and federal programs.`
              : "Pick a county to see color-coded needs and the list for that place."}
          </p>
        </div>
        {showExit ? <QuickExit /> : null}
      </div>
      <div className="mt-3">
        <FilterBar filters={filters} counties={counties} />
      </div>
      <div className="mt-3">
        <CategoryBoard categories={categories} profiles={counted.matches} filters={filters} />
      </div>
      {!hasSelection ? (
        <div className="mt-6 rounded-3xl border border-line bg-white p-5">
          <h2 className="font-serif text-2xl">Choose a county or search to see resources</h2>
          <p className="mt-2 text-sm">
            Pick a county or St. Louis City in the filters above, type a keyword, or choose a category.
            You can also{" "}
            <Link href="/counties" className="font-bold text-[#0c4da2] underline">browse all counties and St. Louis City</Link>.
          </p>
        </div>
      ) : (
      <>
      {result.synonymLabels.length ? (
        <p className="mt-4 rounded-2xl bg-[#f7f1d7] px-4 py-3 text-sm" role="status">
          Plain-language match for “{filters.q}”: {result.synonymLabels.join(", ")}.
        </p>
      ) : null}
      <p className="mt-4 text-sm font-bold" aria-live="polite">
        {result.matches.length} listed {result.matches.length === 1 ? "resource" : "resources"} in {place}.
      </p>
      {county && result.localCount === 0 ? (
        <div className="mt-4 rounded-3xl border border-dashed border-[#d4af37] bg-white p-5">
          <h2 className="font-serif text-2xl">No local or regional listing for this search in {county.name}</h2>
          <p className="mt-2 text-sm">Statewide and federal programs remain available on All. A zero means this guide has no matching local record yet.</p>
          <Link href="/" className="mt-3 inline-flex font-bold text-[#0c4da2] underline">Select a different location</Link>
        </div>
      ) : null}
      <ul className="mt-6 flex list-none flex-col gap-4 p-0">
        {result.matches.map((profile) => (
          <li key={profile.id}>
            <ResourceCard profile={profile} countyName={county ? countyLabel(county.name) : undefined} />
          </li>
        ))}
      </ul>
      {result.confirmCoverage.length ? (
        <section className="mt-8">
          <h2 className="font-serif text-2xl">Confirm county coverage</h2>
          <ul className="mt-4 flex list-none flex-col gap-4 p-0">
            {result.confirmCoverage.map((profile) => (
              <li key={profile.id}><ResourceCard profile={profile} countyName={county ? countyLabel(county.name) : undefined} /></li>
            ))}
          </ul>
        </section>
      ) : null}
      {result.matches.length ? (
        <p className="no-print mt-6">
          <Link className="font-bold text-[#0c4da2] underline" href={`/referral${filtersToQuery(filters)}`}>Open a printable list of these results</Link>
        </p>
      ) : null}
      </>
      )}
    </div>
  );
}
