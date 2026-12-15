import Link from "next/link";
import { CATEGORY_COLORS } from "@/lib/category-colors";
import { filtersToQuery } from "@/lib/filters";
import type { Category, DirectoryFilters, ResourceProfile } from "@/lib/types";

function countFor(profiles: ResourceProfile[], subcategoryId: string): number {
  return profiles.filter(
    (profile) =>
      profile.primarySubcategoryId === subcategoryId ||
      profile.additional.some((item) => item.subcategoryId === subcategoryId),
  ).length;
}

export function CategoryBoard({
  categories,
  profiles,
  filters,
}: {
  categories: Category[];
  profiles: ResourceProfile[];
  filters: DirectoryFilters;
}) {
  const activeCategory = filters.category;
  const pills = (activeCategory ? categories.filter((category) => category.id === activeCategory) : categories).flatMap(
    (category) => category.subcategories.map((sub) => ({ ...sub, categoryId: category.id, count: countFor(profiles, sub.id) })),
  );
  return (
    <div>
      <ul className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        {categories.map((category) => {
          const count = profiles.filter(
            (profile) =>
              profile.primaryCategoryId === category.id ||
              profile.additional.some((item) => item.categoryId === category.id),
          ).length;
          const tone = CATEGORY_COLORS[category.id];
          const href = `/resources${filtersToQuery(filters, { category: category.id, subcategory: "" })}`;
          const selected = activeCategory === category.id;
          return (
            <li key={category.id}>
              <Link
                href={href}
                className="block h-full rounded-xl px-2.5 py-2 shadow-sm lg:rounded-2xl lg:p-3"
                style={{ background: tone?.background ?? "#0c4da2", color: tone?.color ?? "#fff", outline: selected ? "3px solid #083a7d" : undefined }}
                aria-current={selected ? "true" : undefined}
              >
                <span className="block text-sm leading-tight font-bold lg:font-serif lg:text-2xl">{category.name}</span>
                <span className="mt-1 block text-xs font-bold lg:text-sm">{count} listed</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <ul className="mt-3 flex gap-2 overflow-x-auto pb-1" aria-label="Subcategories">
        {pills.map((pill) => {
          const selected = filters.subcategory === pill.id;
          return (
            <li key={pill.id}>
              <Link
                href={`/resources${filtersToQuery(filters, { category: pill.categoryId, subcategory: pill.id })}`}
                className={`inline-flex min-h-10 shrink-0 items-center whitespace-nowrap rounded-full border px-3 text-sm font-bold ${selected ? "border-[#0c4da2] bg-[#0c4da2] text-white" : "border-[#d5e0ef] bg-white text-[#083a7d]"}`}
              >
                {pill.name}
                <span className="ml-2 rounded-full bg-[#f7f1d7] px-2 text-xs text-[#1c1916]">{pill.count}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
