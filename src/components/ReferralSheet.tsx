"use client";

import { useMemo, useState } from "react";
import { referralText } from "@/lib/profile";
import type { ResourceProfile } from "@/lib/types";
import { useReferral } from "./ReferralProvider";

export function ReferralSheet({
  profiles,
  presetIds,
}: {
  profiles: ResourceProfile[];
  presetIds?: string[];
}) {
  const stored = useReferral();
  const [copied, setCopied] = useState(false);
  const ids = presetIds ?? stored.ids;
  const selected = useMemo(
    () => ids.map((id) => profiles.find((profile) => profile.id === id)).filter((profile): profile is ResourceProfile => Boolean(profile)),
    [ids, profiles],
  );
  const sharePath = selected.length ? `/referral?ids=${selected.map((profile) => profile.id).join(",")}` : "/referral";

  async function copyAll() {
    const text = selected.map((profile) => referralText(profile)).join("\n\n----\n\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  async function copyLink() {
    const url = `${window.location.origin}${sharePath}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
  }

  return (
    <div>
      <div className="no-print flex flex-wrap gap-2">
        <button type="button" className="min-h-11 rounded-full bg-forest px-4 font-bold text-white" onClick={() => window.print()}>
          Print or save as PDF
        </button>
        <button type="button" className="min-h-11 rounded-full border border-line bg-white px-4 font-bold" onClick={copyAll}>
          {copied ? "Copied" : "Copy referral info"}
        </button>
        <button type="button" className="min-h-11 rounded-full border border-line bg-white px-4 font-bold" onClick={copyLink}>
          Copy share link
        </button>
        {!presetIds ? (
          <button type="button" className="min-h-11 rounded-full px-4 font-bold underline" onClick={stored.clear}>
            Clear list
          </button>
        ) : null}
      </div>
      {selected.length === 0 ? (
        <p className="mt-6">Your referral list is empty. Add resources from a search result.</p>
      ) : (
        <ol className="mt-6 grid gap-4">
          {selected.map((profile, index) => (
            <li key={profile.id} className="min-w-0 rounded-3xl border border-line bg-card p-5">
              <p className="text-sm font-bold text-muted">Referral {index + 1}</p>
              <h2 className="font-serif text-2xl">{profile.programName}</h2>
              <p className="text-sm">{profile.organizationName}</p>
              <p className="mt-2 text-sm font-bold">{profile.primaryCategoryName} · {profile.primarySubcategoryName} · {profile.badges.coverage}</p>
              <p className="mt-3">{profile.description}</p>
              <p className="mt-3 text-sm">{profile.phone ? `Phone: ${profile.phone}` : "Phone not listed"}</p>
              {profile.address ? <p className="text-sm">Address: {profile.address}</p> : null}
              {profile.hours ? <p className="text-sm">Hours: {profile.hours}</p> : null}
              {profile.eligibility ? <p className="mt-2 text-sm">Eligibility: {profile.eligibility}</p> : null}
              {profile.applicationProcedures ? <p className="mt-2 text-sm">How to apply: {profile.applicationProcedures}</p> : null}
              {profile.referralRequirements ? <p className="mt-2 text-sm">Referral: {profile.referralRequirements}</p> : null}
              <p className="mt-2 text-xs text-muted [overflow-wrap:anywhere]">{profile.badges.verifiedLabel ?? profile.badges.statusLabel} · {profile.sourceUrl}</p>
              {!presetIds ? (
                <button type="button" className="no-print mt-3 text-sm font-bold underline" onClick={() => stored.remove(profile.id)}>
                  Remove
                </button>
              ) : null}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
