import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { COUNTY_VARIANT_SCOPES, CountyView, parseCountyScope } from "@/components/CountyView";
import { getCounties, getCounty } from "@/lib/catalog";

export const dynamicParams = false;

/**
 * Pre-rendered copies of a county page with the coverage filter applied
 * (?scope=local, ?scope=statewide, ?scope=federal). Middleware rewrites those
 * query URLs here so the county page itself can stay static and cacheable.
 */
export function generateStaticParams() {
  return getCounties().flatMap((county) => COUNTY_VARIANT_SCOPES.map((scope) => ({ slug: county.id, scope })));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; scope: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const county = getCounty(slug);
  return {
    title: county ? `${county.name} resources` : "County",
    description: county
      ? `Community resources in ${county.name}, including local, regional, statewide, and federal programs.`
      : "Missouri counties and St. Louis City.",
    alternates: county ? { canonical: `/counties/${county.id}` } : undefined,
  robots: { index: false, follow: true },
  };
}

export default async function CountyScopePage({ params }: { params: Promise<{ slug: string; scope: string }> }) {
  const { slug, scope: scopeParam } = await params;
  const county = getCounty(slug);
  const scope = parseCountyScope(scopeParam);
  if (!county || scope === "all") notFound();
  return <CountyView county={county} scope={scope} />;
}
