import type { Metadata } from "next";
import Link from "next/link";
import { getCategories, getCounties, getProfiles } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Coverage",
  description: "See which Missouri counties have local and regional listings for each kind of help.",
};

export default async function CoveragePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const categoryId = String((await searchParams).category ?? "");
  const categories = getCategories();
  const category = categories.find((item) => item.id === categoryId);
  const counties = getCounties();
  const profiles = getProfiles().filter((profile) => {
    if (!category) return true;
    return (
      profile.primaryCategoryId === category.id ||
      profile.additional.some((item) => item.categoryId === category.id)
    );
  });
  const statewide = profiles.filter((profile) => profile.coverageScope === "statewide").length;
  const federal = profiles.filter((profile) => profile.coverageScope === "federal").length;
  const rows = counties
    .map((county) => ({
      county,
      count: profiles.filter((profile) => profile.coverageCountyIds.includes(county.id)).length,
    }))
    .sort((a, b) => a.count - b.count || a.county.name.localeCompare(b.county.name));
  const gaps = rows.filter((row) => row.count === 0).length;
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-serif text-4xl">Coverage and gaps</h1>
      <p className="mt-3 max-w-3xl">
        Counts are listed resources only. A zero does not mean a county has no services. It means this guide does not yet have a local or regional record for that place
        {category ? ` in ${category.name}` : ""}.
      </p>
      <dl className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl bg-card p-4"><dt className="text-sm font-bold text-muted">Statewide in this view</dt><dd className="font-serif text-4xl">{statewide}</dd></div>
        <div className="rounded-2xl bg-card p-4"><dt className="text-sm font-bold text-muted">Federal in this view</dt><dd className="font-serif text-4xl">{federal}</dd></div>
        <div className="rounded-2xl bg-card p-4"><dt className="text-sm font-bold text-muted">Places with no named local listing</dt><dd className="font-serif text-4xl">{gaps}</dd></div>
      </dl>
      <form className="no-print mt-6" action="/coverage" method="get">
        <label className="text-sm font-bold" htmlFor="coverage-category">
          Category
          <select id="coverage-category" name="category" defaultValue={category?.id ?? ""} className="mt-1 block rounded-xl border border-line bg-white px-3 py-2">
            <option value="">All categories</option>
            {categories.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
        </label>
        <button className="mt-3 min-h-11 rounded-full bg-forest px-4 font-bold text-white" type="submit">Update</button>
      </form>
      <div className="mt-6 overflow-x-auto rounded-3xl border border-line bg-card">
        <table className="w-full min-w-[36rem] text-left text-sm">
          <caption className="px-4 py-3 text-left font-bold">Local and regional listings by place. Statewide and federal programs are counted once above, not repeated in every row.</caption>
          <thead className="border-b border-line">
            <tr>
              <th className="px-4 py-3">Place</th>
              <th className="px-4 py-3">County seat</th>
              <th className="px-4 py-3">Named listings</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.county.id} className="border-b border-line/70">
                <td className="px-4 py-2"><Link className="font-bold underline" href={`/counties/${row.county.id}`}>{row.county.name}</Link></td>
                <td className="px-4 py-2">{row.county.seat}</td>
                <td className="px-4 py-2">{row.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
