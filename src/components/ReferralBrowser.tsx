"use client";

import { useSearchParams } from "next/navigation";
import { searchParamsToRecord, useDirectoryProfiles, useZipIndex } from "@/lib/client-directory";
import { parseFilters, searchDirectory } from "@/lib/filters";
import type { Category, County } from "@/lib/types";
import { ReferralSheet } from "./ReferralSheet";

/** Browser-side version of /referral: reads ?ids= or filter parameters and builds the same list the server used to. */
export function ReferralBrowser({ counties, categories }: { counties: County[]; categories: Category[] }) {
  const searchParams = useSearchParams();
  const params = searchParamsToRecord(new URLSearchParams(searchParams.toString()));
  const { profiles, failed } = useDirectoryProfiles();
  const idParam = typeof params.ids === "string" ? params.ids : "";
  const presetIds = idParam ? idParam.split(",").map((id) => id.trim()).filter(Boolean) : undefined;
  const filters = parseFilters(params);
  const { index: zipIndex } = useZipIndex(Boolean(filters.zip));
  const wantsFiltered = Boolean(
    !presetIds && (filters.q || filters.county || filters.zip || filters.category || filters.subcategory || filters.urgent),
  );

  const intro = (text: string) => <p className="mt-3 text-muted">{text}</p>;

  if (!profiles || (filters.zip && !zipIndex)) {
    return (
      <>
        {intro(
          presetIds
            ? "This shared list is ready to print or save as a PDF from the browser."
            : wantsFiltered
              ? "These are the resources that match the filters you had open."
              : "Resources you add stay in this browser until you clear them.",
        )}
        <p className="mt-6 text-sm font-bold" role="status" aria-live="polite">
          {failed ? "The resource list could not be loaded. Check your connection and reload the page." : "Loading your referral list…"}
        </p>
      </>
    );
  }

  const filtered = wantsFiltered
    ? searchDirectory(profiles, filters, counties, categories, zipIndex).matches.map((profile) => profile.id)
    : undefined;
  return (
    <>
      {intro(
        presetIds
          ? "This shared list is ready to print or save as a PDF from the browser."
          : filtered
            ? "These are the resources that match the filters you had open."
            : "Resources you add stay in this browser until you clear them.",
      )}
      <div className="mt-6">
        <ReferralSheet profiles={profiles} presetIds={presetIds ?? filtered} />
      </div>
    </>
  );
}
