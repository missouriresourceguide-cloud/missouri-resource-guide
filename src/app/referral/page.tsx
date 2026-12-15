import type { Metadata } from "next";
import { ReferralSheet } from "@/components/ReferralSheet";
import { getCategories, getCounties, getProfiles } from "@/lib/catalog";
import { parseFilters, searchDirectory } from "@/lib/filters";

export const metadata: Metadata = {
  title: "Referral list",
  description: "Print or copy the Missouri resources you have saved for a referral.",
};

export default async function ReferralPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const profiles = getProfiles();
  const idParam = typeof params.ids === "string" ? params.ids : "";
  const presetIds = idParam ? idParam.split(",").map((id) => id.trim()).filter(Boolean) : undefined;
  const filters = parseFilters(params);
  const filtered = !presetIds && (filters.q || filters.county || filters.category || filters.subcategory || filters.urgent)
    ? searchDirectory(profiles, filters, getCounties(), getCategories()).matches.map((profile) => profile.id)
    : undefined;
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <p className="text-sm font-bold tracking-wide text-clay uppercase">For caseworkers, Chafee specialists, CASA, hospital social workers, and school counselors</p>
      <h1 className="mt-2 font-serif text-4xl">Referral list</h1>
      <p className="mt-3 text-muted">
        {presetIds
          ? "This shared list is ready to print or save as a PDF from the browser."
          : filtered
            ? "These are the resources that match the filters you had open."
            : "Resources you add stay in this browser until you clear them."}
      </p>
      <div className="mt-6">
        <ReferralSheet profiles={profiles} presetIds={presetIds ?? filtered} />
      </div>
    </div>
  );
}
