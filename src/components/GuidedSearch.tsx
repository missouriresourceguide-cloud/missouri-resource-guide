"use client";

import { useMemo, useState } from "react";
import type { Category, County } from "@/lib/types";

export function GuidedSearch({
  counties,
  categories,
  defaultCounty = "",
}: {
  counties: County[];
  categories: Category[];
  defaultCounty?: string;
}) {
  const [countyQuery, setCountyQuery] = useState("");
  const [category, setCategory] = useState("");
  const [county, setCounty] = useState(defaultCounty);
  const shown = useMemo(() => {
    const q = countyQuery.trim().toLowerCase();
    if (!q) return counties;
    return counties.filter((item) =>
      [item.name, item.shortName, item.seat, ...item.aliases].join(" ").toLowerCase().includes(q),
    );
  }, [counties, countyQuery]);
  const selectedCategory = categories.find((item) => item.id === category);

  return (
    <form action="/resources" method="get" className="rounded-[2rem] border border-line bg-card p-5 shadow-sm md:p-8">
      <ol className="grid gap-8">
        <li>
          <h2 className="font-serif text-2xl">1. Where is help needed?</h2>
          <p className="mt-1 text-sm text-muted">Choose a county or St. Louis City. Statewide and federal programs are included unless you filter them out.</p>
          <label className="mt-4 block text-sm font-bold" htmlFor="county-search">
            Search counties
          </label>
          <input
            id="county-search"
            value={countyQuery}
            onChange={(event) => setCountyQuery(event.target.value)}
            className="mt-1 w-full rounded-2xl border border-line bg-white px-4 py-3"
            placeholder="Type Greene, St. Louis, Boone..."
            autoComplete="off"
          />
          <label className="mt-3 block text-sm font-bold" htmlFor="county">
            County
          </label>
          <select
            id="county"
            name="county"
            size={6}
            value={county}
            onChange={(event) => setCounty(event.target.value)}
            className="mt-1 w-full rounded-2xl border border-line bg-white px-3 py-2"
          >
            <option value="">Any county — include statewide and federal</option>
            {shown.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} · {item.seat}
              </option>
            ))}
          </select>
        </li>
        <li>
          <h2 className="font-serif text-2xl">2. What kind of help?</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {categories.map((item) => (
              <label key={item.id} className={`cursor-pointer rounded-2xl border px-4 py-3 ${category === item.id ? "border-forest bg-[#e7f2ea]" : "border-line bg-white"}`}>
                <input
                  className="mr-2"
                  type="radio"
                  name="category"
                  value={item.id}
                  checked={category === item.id}
                  onChange={() => setCategory(item.id)}
                />
                <span className="font-bold">{item.name}</span>
                <span className="mt-1 block text-sm text-muted">{item.summary}</span>
              </label>
            ))}
          </div>
        </li>
        <li>
          <h2 className="font-serif text-2xl">3. Narrow the need</h2>
          <label className="mt-3 block text-sm font-bold" htmlFor="subcategory">
            Subcategory
          </label>
          <select id="subcategory" name="subcategory" className="mt-1 w-full rounded-2xl border border-line bg-white px-4 py-3" defaultValue="">
            <option value="">All needs in the chosen category</option>
            {(selectedCategory ? selectedCategory.subcategories : categories.flatMap((item) => item.subcategories.map((sub) => ({ ...sub, group: item.name })))).map((sub) => (
              <option key={sub.id} value={sub.id}>
                {"group" in sub ? `${sub.group}: ${sub.name}` : sub.name}
              </option>
            ))}
          </select>
        </li>
      </ol>
      <button type="submit" className="mt-6 min-h-12 rounded-full bg-forest px-6 font-bold text-white">
        Show matching resources
      </button>
    </form>
  );
}
