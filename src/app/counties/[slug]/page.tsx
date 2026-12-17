import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CountyView } from "@/components/CountyView";
import { getCounties, getCounty } from "@/lib/catalog";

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
    alternates: county ? { canonical: `/counties/${county.id}` } : undefined,
  };
}

export default async function CountyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const county = getCounty(slug);
  if (!county) notFound();
  return <CountyView county={county} scope="all" />;
}
