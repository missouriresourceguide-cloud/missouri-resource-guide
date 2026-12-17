"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { searchParamsToRecord, useDirectoryProfiles } from "@/lib/client-directory";
import { filtersToQuery, parseFilters, searchDirectory, sensitiveView } from "@/lib/filters";
import { countyLabel } from "@/lib/site";
import type { Category, County } from "@/lib/types";
import { CategoryBoard } from "./CategoryBoard";
import { FilterBar } from "./FilterBar";
import { QuickExit } from "./QuickExit";
import { ResourceCard } from "./ResourceCard";

const SITE_SUFFIX = " · Missouri Resource Guide";

/**
 * Browser-side version of the /resources page. The page itself is static and ships the
 * "choose a county or search" view; when the address has filters or a search, this
 * component reads them and shows the same results the server used to render.
 */
export function ResourcesBrowser({
  counties,
  categories,
  initial,
}: {
  counties: County[];
  categories: Category[];
  initial: React.ReactNode;
}) {
  const searchParams = useSearchParams();
  const filters = parseFilters(searchParamsToRecord(new URLSearchParams(searchParams.toString())));
  const county = filters.county ? counties.find((item) => item.id === filters.county) : undefined;
  const hasSelection = Boolean(
    filters.q || filters.county || filters.category || filters.subcategory || filters.urgent || filters.scope !== "all",
  );
  const { profiles, failed } = useDirectoryProfiles();

  const title = filters.q
    ? county
      ? `Search ${county.name}`
      : "Search resources"
    : county
      ? `${county.name} resources`
      : "Find Resources";

  useEffect(() => {
    const wanted = (hasSelection ? title : "Find Resources") + SITE_SUFFIX;
    const apply = () => {
      if (document.title !== wanted) document.title = wanted;
    };
    apply();
    // Next.js can re-apply the static page title after hydration or navigation; keep ours.
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [hasSelection, title]);

  if (!hasSelection) return <>{initial}</>;

  const header = (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="font-serif text-3xl text-[#083a7d] md:text-4xl">{county ? `${county.name} resources` : "Find resources"}</h1>
        <p className="mt-1 hidden max-w-2xl text-sm text-muted md:block">
          {county
            ? `Local and regional programs that include ${county.name} are listed with statewide and federal programs.`
            : "Pick a county to see color-coded needs and the list for that place."}
        </p>
      </div>
    </div>
  );

  if (!profiles) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-5">
        {header}
        <div className="mt-3">
          <FilterBar filters={filters} counties={counties} />
        </div>
        <p className="mt-6 text-sm font-bold" role="status" aria-live="polite">
          {failed ? "The resource list could not be loaded. Check your connection and reload the page." : "Loading resources…"}
        </p>
      </div>
    );
  }

  const result = searchDirectory(profiles, filters, counties, categories);
  const counted = searchDirectory(profiles, { ...filters, category: "", subcategory: "" }, counties, categories);
  const showExit = sensitiveView(filters, result.matches);
  const place = county ? county.name : "Missouri";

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
    </div>
  );
}
