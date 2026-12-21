"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { referralText } from "@/lib/profile";
import type { ResourceProfile } from "@/lib/types";
import { CATEGORY_COLORS } from "@/lib/category-colors";
import { AccessBadges } from "./AccessBadges";
import { QuickExit } from "./QuickExit";
import { useReferral } from "./ReferralProvider";
import { PhoneText } from "./PhoneText";
import { SuggestCorrection } from "./SuggestCorrection";

/**
 * One resource in a collapsible list. Collapsed, it is a compact row (name, organization,
 * category · service type, coverage) that can be tapped to open the full details.
 */
export function ResourceCard({
  profile,
  countyName,
  distanceLabel,
  expanded,
  onToggle,
}: {
  profile: ResourceProfile;
  countyName?: string;
  distanceLabel?: string;
  expanded: boolean;
  onToggle: () => void;
}) {
  const referral = useReferral();
  const [copied, setCopied] = useState(false);
  const saved = referral.has(profile.id);
  const panelId = useId();
  const accent = CATEGORY_COLORS[profile.primaryCategoryId]?.background ?? "#0c4da2";
  const showOrganization =
    Boolean(profile.organizationName) &&
    profile.organizationName.trim().toLowerCase() !== profile.programName.trim().toLowerCase();

  async function copyInfo() {
    try {
      await navigator.clipboard.writeText(referralText(profile));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <article
      className="min-w-0 border-l-4 bg-card [overflow-wrap:anywhere]"
      style={{ borderLeftColor: accent }}
      data-resource-id={profile.id}
    >
      <h3 className="m-0">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          aria-controls={panelId}
          className="resource-row-toggle flex w-full min-w-0 items-center gap-3 px-3 py-2.5 text-left hover:bg-paper sm:px-4 sm:py-3"
        >
          <span className="min-w-0 flex-1">
            <span className="resource-row-name block font-serif text-lg leading-snug text-ink sm:text-xl">{profile.programName}</span>
            {showOrganization ? (
              <span className="mt-0.5 block text-sm leading-snug font-bold text-muted">{profile.organizationName}</span>
            ) : null}
            <span className="mt-0.5 block text-sm leading-snug text-muted">
              <span className="font-bold text-forest">{profile.primaryCategoryName}</span>
              {" · "}
              {profile.primarySubcategoryName}
              {profile.badges.coverage ? ` · ${profile.badges.coverage}` : ""}
              {distanceLabel ? ` · ${distanceLabel}` : ""}
            </span>
          </span>
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className={`h-5 w-5 shrink-0 text-forest transition-transform ${expanded ? "rotate-180" : ""}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 7.5l5 5 5-5" />
          </svg>
        </button>
      </h3>
      <div
        id={panelId}
        hidden={!expanded}
        className="resource-details border-t border-line px-3 pt-3 pb-4 sm:px-5 sm:pb-5"
      >
        {profile.sensitive ? (
          <div className="mb-3">
            <QuickExit />
          </div>
        ) : null}
        <p className="text-sm">
          <span className="font-bold">{profile.primaryCategoryName}</span>
          <span className="text-muted"> · {profile.primarySubcategoryName}</span>
          {profile.additional.length ? (
            <span className="text-muted"> · Also {profile.additional.map((item) => item.subcategoryName).join(", ")}</span>
          ) : null}
        </p>
        <div className="mt-3">
          <AccessBadges badges={profile.badges} />
        </div>
        <p className="mt-3 text-sm font-bold text-forest">{profile.coverageText}</p>
        {profile.partialCoverageNote ? (
          <p className="mt-2 text-sm">{profile.partialCoverageNote}</p>
        ) : null}
        {profile.description ? <p className="mt-3">{profile.description}</p> : null}
        <dl className="mt-4 grid gap-2 text-sm">
          {profile.phone ? (
            <div>
              <dt className="font-bold">Phone</dt>
              <dd><PhoneText value={profile.phone} /></dd>
            </div>
          ) : null}
          {profile.phoneLines ? (
            <div>
              <dt className="font-bold">Phone lines</dt>
              <dd><PhoneText value={profile.phoneLines} /></dd>
            </div>
          ) : null}
          {profile.website ? (
            <div>
              <dt className="font-bold">Website</dt>
              <dd><a className="underline break-all" href={profile.website}>{profile.website.replace(/^https?:\/\//, "")}</a></dd>
            </div>
          ) : null}
          {profile.address ? (
            <div>
              <dt className="font-bold">Address</dt>
              <dd>{profile.address}</dd>
            </div>
          ) : null}
          {profile.hours ? (
            <div>
              <dt className="font-bold">Hours</dt>
              <dd>{profile.hours}</dd>
            </div>
          ) : null}
          {profile.dropBox ? (
            <div>
              <dt className="font-bold">Drop box</dt>
              <dd>{profile.dropBox}</dd>
            </div>
          ) : null}
          {profile.listedServices ? (
            <div>
              <dt className="font-bold">Services</dt>
              <dd>{profile.listedServices}</dd>
            </div>
          ) : null}
          {profile.eligibility ? (
            <div>
              <dt className="font-bold">Eligibility</dt>
              <dd>{profile.eligibility}</dd>
            </div>
          ) : null}
          {profile.cost ? (
            <div>
              <dt className="font-bold">Cost</dt>
              <dd>{profile.cost}</dd>
            </div>
          ) : null}
          {profile.requiredDocumentation ? (
            <div>
              <dt className="font-bold">Documents</dt>
              <dd>{profile.requiredDocumentation}</dd>
            </div>
          ) : null}
        </dl>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="min-h-11 rounded-full bg-forest px-4 text-sm font-bold text-white" onClick={() => referral.toggle(profile.id)}>
            {saved ? "Remove from referral list" : "Add to referral list"}
          </button>
          <button type="button" className="min-h-11 rounded-full border border-line bg-white px-4 text-sm font-bold" onClick={copyInfo}>
            {copied ? "Copied" : "Copy referral info"}
          </button>
          <Link href={`/resources/${profile.id}`} className="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-bold underline">
            Full profile
          </Link>
          <SuggestCorrection
            programName={profile.programName}
            countyName={countyName || (profile.countyNames.length === 1 ? profile.countyNames[0] : "Missouri")}
            programId={profile.id}
          />
        </div>
        {profile.sourceUrl ? (
          <p className="mt-3 text-xs text-muted [overflow-wrap:anywhere]">
            Source:{" "}
            <a className="underline" href={profile.sourceUrl}>
              {profile.sourceUrl.replace(/^https?:\/\//, "")}
            </a>
          </p>
        ) : null}
      </div>
    </article>
  );
}
