import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategories, getProfiles } from "@/lib/catalog";

export function generateStaticParams() {
  return getCategories().map((category) => ({ slug: category.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategories().find((item) => item.id === slug);
  return {
    title: category?.name ?? "Category",
    description: category
      ? `${category.name} resources in Missouri: ${category.summary}`
      : "Browse Missouri community resources by category.",
    alternates: category ? { canonical: `/categories/${category.id}` } : undefined,
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = getCategories().find((item) => item.id === slug);
  if (!category) notFound();
  const profiles = getProfiles();
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-serif text-4xl">{category.name}</h1>
      <p className="mt-3 max-w-2xl text-muted">{category.summary}</p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {category.subcategories.map((sub) => {
          const count = profiles.filter(
            (profile) =>
              profile.primarySubcategoryId === sub.id ||
              profile.additional.some((item) => item.subcategoryId === sub.id),
          ).length;
          return (
            <li key={sub.id}>
              <Link href={`/resources?category=${category.id}&subcategory=${sub.id}`} className="block rounded-3xl border border-line bg-card p-5 hover:border-forest">
                <span className="font-serif text-2xl">{sub.name}</span>
                <span className="mt-2 block text-sm text-muted">
                  {count} listed {count === 1 ? "resource" : "resources"}
                  {count === 0 ? ". None published yet. You can suggest one." : ""}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
