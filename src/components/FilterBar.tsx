"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { filtersToQuery } from "@/lib/filters";
import { matchCountyName, normalizeZip, ZIP_RADII } from "@/lib/zip-search";
import type { County, DirectoryFilters, ScopeFilter } from "@/lib/types";

const scopes: { value: ScopeFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "local", label: "Local Only" },
  { value: "statewide", label: "Statewide" },
  { value: "federal", label: "Federal" },
];

export function FilterBar({ filters, counties }: { filters: DirectoryFilters; counties: County[] }) {
  const router = useRouter();
  const [keyword, setKeyword] = useState(filters.q);
  const [place, setPlace] = useState(filters.zip || "");
  const [placeError, setPlaceError] = useState("");

  useEffect(() => {
    setKeyword(filters.q);
  }, [filters.q]);

  useEffect(() => {
    setPlace(filters.zip || "");
    setPlaceError("");
  }, [filters.zip]);

  useEffect(() => {
    if (keyword === filters.q) return;
    const timer = window.setTimeout(() => {
      router.replace(`/resources${filtersToQuery(filters, { q: keyword })}`, { scroll: false });
    }, 250);
    return () => window.clearTimeout(timer);
  }, [keyword, filters, router]);

  function go(overrides: Partial<DirectoryFilters>) {
    router.replace(`/resources${filtersToQuery(filters, overrides)}`, { scroll: false });
  }

  const filtersActive = Boolean(
    filters.q || filters.county || filters.zip || filters.category || filters.subcategory || filters.urgent || filters.scope !== "all",
  );

  function applyPlace(event: React.FormEvent) {
    event.preventDefault();
    const zip = normalizeZip(place);
    if (zip) {
      go({ zip, county: "" });
      setPlaceError("");
      return;
    }
    const county = matchCountyName(place, counties);
    if (county) {
      go({ county: county.id, zip: "" });
      setPlaceError("");
      return;
    }
    setPlaceError("Enter a Missouri county or a 5-digit ZIP code.");
  }

  return (
    <div className="no-print rounded-2xl border border-line bg-white px-3 py-2.5 shadow-sm md:px-4 md:py-3">
      <div className="grid gap-3 md:grid-cols-[1.4fr_1fr] md:items-end">
        <label className="text-sm font-bold text-[#083a7d]">
          Keyword
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="electric bill, eviction, diapers"
            className="mt-1 min-h-11 w-full rounded-xl border border-line bg-white px-3 py-2 font-normal"
          />
        </label>
        <label className="text-sm font-bold text-[#083a7d]">
          County
          <select
            value={filters.zip ? "" : filters.county}
            onChange={(event) => go({ county: event.target.value, zip: "" })}
            className="mt-1 min-h-11 w-full rounded-xl border border-line bg-white px-3 py-2 font-normal"
          >
            <option value="">All counties</option>
            {counties.map((county) => (
              <option key={county.id} value={county.id}>
                {county.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <form onSubmit={applyPlace} className="mt-3">
        <label className="text-sm font-bold text-[#083a7d]">
          County or ZIP code
          <span className="mt-1 flex flex-col gap-2 sm:flex-row">
            <input
              value={place}
              onChange={(event) => setPlace(event.target.value)}
              placeholder="Search by county or Missouri ZIP code (e.g., 63129)"
              className="min-h-11 w-full rounded-xl border border-line bg-white px-3 py-2 font-normal"
              autoComplete="postal-code"
            />
            <button type="submit" className="min-h-11 rounded-full bg-[#0c4da2] px-4 text-sm font-bold text-white">
              Use this place
            </button>
          </span>
        </label>
        {placeError ? <p className="mt-1 text-sm font-bold text-[#083a7d]">{placeError}</p> : null}
      </form>
      {filters.zip ? (
        <fieldset className="mt-3 min-w-0">
          <legend className="text-sm font-bold text-[#083a7d]">How far to look</legend>
          <div className="mt-1 flex flex-wrap gap-1 rounded-2xl bg-[#e6eef8] p-1">
            {ZIP_RADII.map((radius) => (
              <label
                key={radius.value}
                className={`inline-flex min-h-11 cursor-pointer items-center rounded-full px-3 text-sm font-bold ${filters.radius === radius.value ? "bg-[#0c4da2] text-white" : "text-[#083a7d]"}`}
              >
                <input
                  className="sr-only"
                  type="radio"
                  name="zip-radius"
                  value={radius.value}
                  checked={filters.radius === radius.value}
                  onChange={() => go({ radius: radius.value })}
                />
                {radius.label}
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <fieldset className="min-w-0">
          <legend className="sr-only">Coverage</legend>
          <div className="flex flex-wrap gap-1 rounded-full bg-[#e6eef8] p-1">
            {scopes.map((scope) => (
              <label
                key={scope.value}
                className={`inline-flex min-h-11 cursor-pointer items-center rounded-full px-3 text-sm font-bold ${filters.scope === scope.value ? "bg-[#0c4da2] text-white" : "text-[#083a7d]"}`}
              >
                <input
                  className="sr-only"
                  type="radio"
                  name="scope"
                  value={scope.value}
                  checked={filters.scope === scope.value}
                  onChange={() => go({ scope: scope.value })}
                />
                {scope.label}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-3 text-sm font-bold text-[#083a7d]">
          <input
            type="checkbox"
            checked={filters.urgent}
            onChange={(event) => go({ urgent: event.target.checked })}
          />
          Urgent / same-day help
        </label>
        {filtersActive ? (
          <button type="button" className="min-h-11 px-2 text-sm font-bold text-[#0c4da2] underline" onClick={() => router.replace("/resources", { scroll: false })}>
            Clear
          </button>
        ) : null}
      </div>
    </div>
  );
}
