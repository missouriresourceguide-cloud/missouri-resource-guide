"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { filtersToQuery } from "@/lib/filters";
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

  useEffect(() => {
    setKeyword(filters.q);
  }, [filters.q]);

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
    filters.q || filters.county || filters.category || filters.subcategory || filters.urgent || filters.scope !== "all",
  );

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
            value={filters.county}
            onChange={(event) => go({ county: event.target.value })}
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
