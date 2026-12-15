"use client";

import Link from "next/link";
import { useState } from "react";
import { telHref } from "@/lib/format";
import { referralText } from "@/lib/profile";
import type { ResourceProfile } from "@/lib/types";
import { CATEGORY_COLORS } from "@/lib/category-colors";
import { AccessBadges } from "./AccessBadges";
import { QuickExit } from "./QuickExit";
import { useReferral } from "./ReferralProvider";
import { SuggestCorrection } from "./SuggestCorrection";

export function ResourceCard({ profile, countyName }: { profile: ResourceProfile; countyName?: string }) {
  const referral = useReferral();
  const [copied, setCopied] = useState(false);
  const phone = telHref(profile.phone);
  const saved = referral.has(profile.id);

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
      <article className="min-w-0 rounded-3xl border border-line border-l-8 bg-card p-5 shadow-sm [overflow-wrap:anywhere]" style={{ borderLeftColor: CATEGORY_COLORS[profile.primaryCategoryId]?.background ?? "#0c4da2" }}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-muted">{profile.organizationName}</p>
          <h3 className="font-serif text-2xl leading-tight">
            <Link href={`/resources/${profile.id}`} className="underline decoration-transparent underline-offset-4 hover:decoration-current">
              {profile.programName}
            </Link>
          </h3>
        </div>
        {profile.sensitive ? <QuickExit /> : null}
      </div>
      <p className="mt-3 text-sm">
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
            <dd>{phone ? <a className="underline" href={phone}>{profile.phone}</a> : profile.phone}</dd>
          </div>
        ) : null}
        {profile.phoneLines ? (
          <div>
            <dt className="font-bold">Phone lines</dt>
            <dd>{profile.phoneLines}</dd>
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
    </article>
  );
}
