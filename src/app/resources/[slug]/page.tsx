import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProfileView } from "@/components/ProfileView";
import { SuggestCorrection } from "@/components/SuggestCorrection";
import { countyLabel } from "@/lib/site";
import { getCounty, getProfile, getProfiles } from "@/lib/catalog";

export function generateStaticParams() {
  return getProfiles().map((profile) => ({ slug: profile.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const profile = getProfile(slug);
  const summary = profile?.description?.slice(0, 160);
  return {
    title: profile ? profile.programName : "Resource",
    description: summary || (profile ? `${profile.organizationName} — ${profile.programName}` : "Missouri community resource"),
    alternates: profile ? { canonical: `/resources/${profile.id}` } : undefined,
  };
}

export default async function ResourceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const profile = getProfile(slug);
  if (!profile) notFound();
  const locationCountyId =
    profile.locations.find((location) => location.countyId)?.countyId ??
    (profile.coverageCountyIds.length === 1 ? profile.coverageCountyIds[0] : undefined);
  const county = locationCountyId ? getCounty(locationCountyId) : undefined;
  const place = county ? countyLabel(county.name) : undefined;
  const backLabel = place ? `Back to resources in ${place}` : "Back to resources";
  const backHref = county ? `/resources?county=${county.id}` : "/resources";
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="no-print flex flex-wrap gap-2">
        <Link href={backHref} className="inline-flex min-h-11 items-center rounded-full bg-[#0c4da2] px-4 text-sm font-bold text-white">{backLabel}</Link>
        <Link href="/" className="inline-flex min-h-11 items-center rounded-full border border-[#d5e0ef] bg-white px-4 text-sm font-bold text-[#083a7d]">Select different location</Link>
        <SuggestCorrection
          programName={profile.programName}
          countyName={county ? countyLabel(county.name) : "Missouri"}
          programId={profile.id}
          className="rounded-full border border-[#d5e0ef] bg-white text-[#083a7d]"
        />
      </div>
      <div className="mt-6">
        <ProfileView profile={profile} />
      </div>
    </div>
  );
}
