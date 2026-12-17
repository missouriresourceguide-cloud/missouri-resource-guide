import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryBoard } from "@/components/CategoryBoard";
import { ResourceCard } from "@/components/ResourceCard";
import { getCategories, getCounties, getCounty, getProfiles } from "@/lib/catalog";
import { searchDirectory } from "@/lib/filters";
import { countyLabel } from "@/lib/site";

export function generateStaticParams() {
  return getCounties().map((county) => ({ slug: county.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const county = getCounty((await params).slug);
  return {
    title: county ? `${county.name} resources` : "County",
    description: county
      ? `Community resources in ${county.name}, including local, regional, statewide, and federal programs.`
      : "Missouri counties and St. Louis City.",
  };
}

export default async function CountyPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const county = getCounty(slug);
  if (!county) notFound();
  const scopeParam = (await searchParams).scope;
  const scope = scopeParam === "local" || scopeParam === "statewide" || scopeParam === "federal" ? scopeParam : "all";
  const categories = getCategories();
  const result = searchDirectory(
    getProfiles(),
    {
      q: "",
      county: county.id,
      category: "",
      subcategory: "",
      scope,
      urgent: false,
      cost: "",
      availability: "",
      language: "",
      access: "",
      status: "",
    },
    getCounties(),
    categories,
  );
  const links = [
    ["all", "All"],
    ["local", "Local Only"],
    ["statewide", "Statewide"],
    ["federal", "Federal"],
  ] as const;
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <p className="text-sm font-bold tracking-wide text-muted uppercase">{county.kind === "independent-city" ? "Independent city" : "County"}</p>
      <h1 className="mt-1 font-serif text-5xl">{county.name}</h1>
      <p className="mt-3 max-w-2xl text-muted">{county.kind === "independent-city" ? "" : `County seat: ${county.seat}. `}Statewide and federal resources are included on All.</p>
      <div className="mt-6">
        <CategoryBoard
          categories={categories}
          profiles={result.matches}
          filters={{
            q: "",
            county: county.id,
            category: "",
            subcategory: "",
            scope,
            urgent: false,
            cost: "",
            availability: "",
            language: "",
            access: "",
            status: "",
          }}
        />
      </div>
      <div className="mt-4 flex flex-wrap gap-2" aria-label="Coverage filter">
        {links.map(([value, label]) => (
          <Link
            key={value}
            href={value === "all" ? `/counties/${county.id}` : `/counties/${county.id}?scope=${value}`}
            className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-bold ${scope === value ? "bg-forest text-white" : "border border-line bg-white"}`}
            aria-current={scope === value ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </div>
      <p className="mt-4 text-sm font-bold" aria-live="polite">{result.matches.length} resources · {result.localCount} name this place</p>
      {scope !== "statewide" && scope !== "federal" && result.matches.every((profile) => profile.coverageScope !== "local" && !profile.locations.some((location) => location.countyId === county.id)) ? (
        <div className="mt-4 rounded-3xl border border-dashed border-clay bg-card p-5">
          <h2 className="font-serif text-2xl">Looking for something based in {county.name}?</h2>
          <p className="mt-2 text-sm">
            The list below includes regional programs that name {county.name}, plus statewide and federal programs when All is selected.
            A low count means this guide is still collecting local organizations. Suggest one if you know it.
          </p>
          <Link href="/suggest" className="mt-3 inline-flex font-bold underline">Suggest a resource</Link>
        </div>
      ) : null}
      <div className="mt-6 grid gap-4">
        {result.matches.map((profile) => (
          <ResourceCard key={profile.id} profile={profile} countyName={countyLabel(county.name)} />
        ))}
      </div>
      <p className="mt-6">
        <Link className="font-bold underline" href={`/resources?county=${county.id}`}>Open this county in the full filter</Link>
      </p>
    </div>
  );
}
