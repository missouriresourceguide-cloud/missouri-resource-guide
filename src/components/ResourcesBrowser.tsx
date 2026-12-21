"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { searchParamsToRecord, useDirectoryProfiles, useZipIndex } from "@/lib/client-directory";
import { filtersToQuery, parseFilters, searchDirectory, sensitiveView } from "@/lib/filters";
import { countyLabel } from "@/lib/site";
import { countyNames, listingDistance, matchCountyName } from "@/lib/zip-search";
import type { Category, County } from "@/lib/types";
import { CategoryBoard } from "./CategoryBoard";
import { FilterBar } from "./FilterBar";
import { QuickExit } from "./QuickExit";
import { ResourceList } from "./ResourceList";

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
  const params = searchParamsToRecord(new URLSearchParams(searchParams.toString()));
  const parsed = parseFilters(params);
  const placeCounty = !parsed.zip && params.place ? matchCountyName(params.place, counties) : undefined;
  const filters = placeCounty ? { ...parsed, county: placeCounty.id } : parsed;
  const { index: zipIndex, failed: zipFailed } = useZipIndex(Boolean(filters.zip));
  const zipRecord = filters.zip && zipIndex ? zipIndex.zips[filters.zip] : undefined;
  const zipCountyIds = zipRecord?.counties ?? [];
  const countyId = filters.zip ? zipCountyIds[0] ?? "" : filters.county;
  const county = countyId ? counties.find((item) => item.id === countyId) : undefined;
  const searchFilters = filters.zip ? { ...filters, county: countyId } : filters;
  const hasSelection = Boolean(
    filters.q || filters.county || filters.zip || params.place || filters.category || filters.subcategory || filters.urgent || filters.scope !== "all",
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

  if (filters.zip && zipIndex && !zipRecord) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-5">
        <h1 className="font-serif text-3xl text-[#083a7d] md:text-4xl">Find resources</h1>
        <div className="mt-3">
          <FilterBar filters={filters} counties={counties} />
        </div>
        <div className="mt-6 rounded-3xl border border-dashed border-[#d4af37] bg-white p-5">
          <h2 className="font-serif text-2xl">That ZIP code is not in Missouri</h2>
          <p className="mt-2 text-sm">
            This guide only covers Missouri ZIP codes. Check the number, or search by county name instead.
          </p>
        </div>
      </div>
    );
  }

  if (params.place && !filters.zip && !placeCounty && !filters.county) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-5">
        <h1 className="font-serif text-3xl text-[#083a7d] md:text-4xl">Find resources</h1>
        <div className="mt-3">
          <FilterBar filters={filters} counties={counties} />
        </div>
        <p className="mt-6 text-sm font-bold">Enter a Missouri county, St. Louis City, or a 5-digit Missouri ZIP code.</p>
      </div>
    );
  }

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

  if (!profiles || (filters.zip && !zipIndex)) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-5">
        {header}
        <div className="mt-3">
          <FilterBar filters={filters} counties={counties} />
        </div>
        <p className="mt-6 text-sm font-bold" role="status" aria-live="polite">
          {failed || zipFailed ? "The resource list could not be loaded. Check your connection and reload the page." : "Loading resources…"}
        </p>
      </div>
    );
  }

  const result = searchDirectory(profiles, searchFilters, counties, categories, zipIndex);
  const counted = searchDirectory(profiles, { ...searchFilters, category: "", subcategory: "" }, counties, categories, zipIndex);
  const distanceLabels: Record<string, string> = {};
  if (filters.zip && zipIndex) {
    for (const profile of [...result.matches, ...result.confirmCoverage]) {
      const distance = listingDistance(profile, filters.zip, zipIndex);
      if (distance) distanceLabels[profile.id] = distance.label;
    }
  }
  const zipPlace = zipRecord
    ? `${filters.zip} · ${zipRecord.city} · ${countyNames(zipRecord.counties, counties).join(" and ")}`
    : "";
  const showExit = sensitiveView(filters, result.matches);
  const place = county ? county.name : "Missouri";

  return (
    <div className="mx-auto max-w-6xl px-4 py-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl text-[#083a7d] md:text-4xl">
            {filters.zip ? `Resources near ${filters.zip}` : county ? `${county.name} resources` : "Find resources"}
          </h1>
          <p className="mt-1 hidden max-w-2xl text-sm text-muted md:block">
            {filters.zip && zipRecord
              ? `${zipPlace}. Nearest physical locations are listed first.`
              : county
                ? `Local and regional programs that include ${county.name} are listed with statewide and federal programs.`
                : "Pick a county to see color-coded needs and the list for that place."}
          </p>
        </div>
        {showExit ? <QuickExit /> : null}
      </div>
      <div className="mt-3">
          <FilterBar filters={searchFilters} counties={counties} />
      </div>
      <div className="mt-3">
        <CategoryBoard categories={categories} profiles={counted.matches} filters={searchFilters} />
      </div>
      {result.synonymLabels.length ? (
        <p className="mt-4 rounded-2xl bg-[#f7f1d7] px-4 py-3 text-sm" role="status">
          Plain-language match for “{filters.q}”: {result.synonymLabels.join(", ")}.
        </p>
      ) : null}
      <p className="mt-4 text-sm font-bold" aria-live="polite">
        {result.matches.length} listed {result.matches.length === 1 ? "resource" : "resources"}
        {filters.zip ? ` near ${filters.zip}` : ` in ${place}`}.
      </p>
      {county && result.localCount === 0 ? (
        <div className="mt-4 rounded-3xl border border-dashed border-[#d4af37] bg-white p-5">
          <h2 className="font-serif text-2xl">No local or regional listing for this search in {county.name}</h2>
          <p className="mt-2 text-sm">Statewide and federal programs remain available on All. A zero means this guide has no matching local record yet.</p>
          <Link href="/" className="mt-3 inline-flex font-bold text-[#0c4da2] underline">Select a different location</Link>
        </div>
      ) : null}
      {result.matches.length ? (
        <div className="mt-4">
            <ResourceList
            profiles={result.matches}
            countyName={county ? countyLabel(county.name) : undefined}
            label={"Resources in " + place}
            distanceLabels={distanceLabels}
            nearestFirst={Boolean(filters.zip)}
          />
        </div>
      ) : null}
      {result.confirmCoverage.length ? (
        <section className="mt-8">
          <h2 className="font-serif text-2xl">Confirm county coverage</h2>
          <div className="mt-4">
            <ResourceList
              profiles={result.confirmCoverage}
              countyName={county ? countyLabel(county.name) : undefined}
              label="Resources to confirm county coverage"
            />
          </div>
        </section>
      ) : null}
      {result.matches.length ? (
        <p className="no-print mt-6">
              <Link className="font-bold text-[#0c4da2] underline" href={`/referral${filtersToQuery(searchFilters)}`}>Open a printable list of these results</Link>
        </p>
      ) : null}
    </div>
  );
}
