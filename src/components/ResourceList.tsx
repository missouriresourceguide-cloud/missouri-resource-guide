"use client";

import { useState } from "react";
import type { ResourceProfile } from "@/lib/types";
import { ResourceCard } from "./ResourceCard";

/**
 * Compact, collapsible list of resources. Every row starts collapsed; each can be opened
 * on its own, or all at once with the Expand all / Collapse all button.
 */
export function ResourceList({
  profiles,
  countyName,
  label = "Resources",
  distanceLabels,
  nearestFirst = false,
}: {
  profiles: ResourceProfile[];
  countyName?: string;
  label?: string;
  distanceLabels?: Record<string, string>;
  nearestFirst?: boolean;
}) {
  const [openIds, setOpenIds] = useState<ReadonlySet<string>>(() => new Set());
  const allOpen = profiles.length > 0 && profiles.every((profile) => openIds.has(profile.id));

  function toggle(id: string) {
    setOpenIds((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    setOpenIds(allOpen ? new Set() : new Set(profiles.map((profile) => profile.id)));
  }

  return (
    <div className="resource-list min-w-0">
      {profiles.length > 1 ? (
        <div className="no-print mb-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-muted">
            {nearestFirst ? "Nearest physical locations first. Tap a resource to see its details." : "Listed A–Z. Tap a resource to see its details."}
          </p>
          <button
            type="button"
            onClick={toggleAll}
            className="ml-auto inline-flex min-h-10 items-center rounded-full border border-line bg-white px-3 text-sm font-bold text-forest hover:bg-paper"
          >
            {allOpen ? "Collapse all" : "Expand all"}
          </button>
        </div>
      ) : null}
      <ul aria-label={label} className="m-0 list-none overflow-hidden rounded-2xl border border-line bg-card p-0 shadow-sm">
        {profiles.map((profile) => (
          <li key={profile.id} className="min-w-0 border-b border-line last:border-b-0">
            <ResourceCard
              profile={profile}
              countyName={countyName}
              distanceLabel={distanceLabels?.[profile.id]}
              expanded={openIds.has(profile.id)}
              onToggle={() => toggle(profile.id)}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
