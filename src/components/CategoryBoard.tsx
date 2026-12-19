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

const PILL_BASE =
  "inline-flex min-h-10 max-w-full items-center gap-2 rounded-2xl border px-3 py-1.5 text-left text-sm leading-snug font-bold [overflow-wrap:anywhere]";
const PILL_ON = "border-[#0c4da2] bg-[#0c4da2] text-white";
const PILL_OFF = "border-[#d5e0ef] bg-white text-[#083a7d]";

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
  const selectedCategory = categories.find((category) => category.id === activeCategory);
  // A subcategory chosen without its main category (e.g. a hand-edited link) still gets the panel.
  const panelCategory =
    selectedCategory ??
    (filters.subcategory
      ? categories.find((category) => category.subcategories.some((sub) => sub.id === filters.subcategory))
      : undefined);
  const categoryCount = (category: Category) =>
    profiles.filter(
      (profile) =>
        profile.primaryCategoryId === category.id ||
        profile.additional.some((item) => item.categoryId === category.id),
    ).length;
  const pills = panelCategory
    ? panelCategory.subcategories.map((sub) => ({ ...sub, count: countFor(profiles, sub.id) }))
    : [];
  const clearHref = `/resources${filtersToQuery(filters, { category: "", subcategory: "" })}`;
  return (
    <div>
      <ul className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        {categories.map((category) => {
          const count = categoryCount(category);
          const tone = CATEGORY_COLORS[category.id];
          const selected = panelCategory?.id === category.id;
          const href = selected
            ? clearHref
            : `/resources${filtersToQuery(filters, { category: category.id, subcategory: "" })}`;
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
      {panelCategory ? (
        <section
          className="mt-3 rounded-2xl border border-line bg-white p-3 shadow-sm"
          aria-labelledby="subcategory-panel-heading"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <h2 id="subcategory-panel-heading" className="min-w-0 text-sm font-bold text-[#083a7d] [overflow-wrap:anywhere]">
              Subcategories in {panelCategory.name}
            </h2>
            <Link href={clearHref} className="text-sm font-bold text-[#0c4da2] underline">
              Clear<span className="sr-only"> {panelCategory.name} category</span>
            </Link>
          </div>
          <ul className="mt-2 flex flex-wrap gap-2" aria-label={`Subcategories in ${panelCategory.name}`}>
            <li className="max-w-full">
              <Link
                href={`/resources${filtersToQuery(filters, { category: panelCategory.id, subcategory: "" })}`}
                className={`${PILL_BASE} ${!filters.subcategory ? PILL_ON : PILL_OFF}`}
                aria-current={!filters.subcategory ? "true" : undefined}
              >
                <span className="min-w-0">All {panelCategory.name}</span>
                <span
                  className={`shrink-0 rounded-full px-2 text-xs ${
                    !filters.subcategory ? "bg-white text-[#083a7d]" : "bg-[#f7f1d7] text-[#1c1916]"
                  }`}
                >
                  {categoryCount(panelCategory)}
                </span>
              </Link>
            </li>
            {pills.map((pill) => {
              const selected = filters.subcategory === pill.id;
              return (
                <li key={pill.id} className="max-w-full">
                  <Link
                    href={`/resources${filtersToQuery(filters, { category: panelCategory.id, subcategory: pill.id })}`}
                    className={`${PILL_BASE} ${selected ? PILL_ON : PILL_OFF}`}
                    aria-current={selected ? "true" : undefined}
                  >
                    <span className="min-w-0">{pill.name}</span>
                    <span
                      className={`shrink-0 rounded-full px-2 text-xs ${
                        selected ? "bg-white text-[#083a7d]" : "bg-[#f7f1d7] text-[#1c1916]"
                      }`}
                    >
                      {pill.count}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ) : (
        <p className="mt-3 text-sm text-muted">Choose a category above to see its subcategories.</p>
      )}
    </div>
  );
}
