import {
  datasetSourceLabel,
  formatVerifiedDate,
  isDatasetSource,
  splitEmailText,
  webHref,
} from "@/lib/format";
import type { ResourceProfile } from "@/lib/types";
import { AccessBadges } from "./AccessBadges";
import { QuickExit } from "./QuickExit";
import { PhoneText } from "./PhoneText";
import { ResourceActions } from "./ResourceActions";

const rowClass = "grid gap-1 border-b border-line py-3 sm:grid-cols-[16rem_1fr]";

function Row({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <div className={rowClass}>
      <dt className="text-sm font-bold">{label}</dt>
      <dd className="min-w-0 [overflow-wrap:anywhere]">{value}</dd>
    </div>
  );
}

function PhoneRow({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <div className={rowClass}>
      <dt className="text-sm font-bold">{label}</dt>
      <dd className="min-w-0 [overflow-wrap:anywhere]">
        <PhoneText value={value} />
      </dd>
    </div>
  );
}

function WebsiteRow({ value }: { value: string | null }) {
  if (!value) return null;
  const href = webHref(value);
  return (
    <div className={rowClass}>
      <dt className="text-sm font-bold">Official website</dt>
      <dd className="min-w-0 [overflow-wrap:anywhere]">
        {href ? (
          <a className="underline" href={href} target="_blank" rel="noopener noreferrer">
            {value}
          </a>
        ) : (
          value
        )}
      </dd>
    </div>
  );
}

function EmailRow({ value }: { value: string | null }) {
  if (!value) return null;
  return (
    <div className={rowClass}>
      <dt className="text-sm font-bold">Email address</dt>
      <dd className="min-w-0 [overflow-wrap:anywhere]">
        {splitEmailText(value).map((segment, index) =>
          segment.href ? (
            <a key={index} className="underline" href={segment.href}>
              {segment.text}
            </a>
          ) : (
            <span key={index}>{segment.text}</span>
          ),
        )}
      </dd>
    </div>
  );
}

function SourceRow({ value }: { value: string | null }) {
  if (!value) return null;
  const href = webHref(value);
  const dataset = isDatasetSource(value);
  return (
    <div className={rowClass}>
      <dt className="text-sm font-bold">Source</dt>
      <dd className="min-w-0 [overflow-wrap:anywhere]">
        {dataset ? <span className="block text-sm font-bold">{datasetSourceLabel(value)}</span> : null}
        {href ? (
          <a className="underline break-all" href={href} target="_blank" rel="noopener noreferrer">
            {value}
          </a>
        ) : (
          <span className="break-all">{value}</span>
        )}
      </dd>
    </div>
  );
}

export function ProfileView({ profile }: { profile: ResourceProfile }) {
  const showHowTo = Boolean(
    profile.applicationProcedures ||
      profile.referralRequirements ||
      profile.requiredDocumentation ||
      profile.cost ||
      profile.phone ||
      profile.availabilityLabel !== "Not listed",
  );
  const additional = profile.additional.length
    ? profile.additional.map((item) => `${item.categoryName} — ${item.subcategoryName}`).join("; ")
    : null;
  return (
    <article>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold tracking-wide text-muted uppercase">{profile.organizationName}</p>
          <h1 className="mt-1 font-serif text-4xl leading-tight">{profile.programName}</h1>
        </div>
        {profile.sensitive ? <QuickExit /> : null}
      </div>
      <div className="mt-4">
        <AccessBadges badges={profile.badges} />
      </div>
      {profile.partialCoverageNote ? (
        <p className="mt-4 text-sm font-bold">{profile.partialCoverageNote}</p>
      ) : null}
      {profile.description ? <p className="mt-4 max-w-3xl text-lg">{profile.description}</p> : null}
      {showHowTo ? <section className="mt-6 rounded-3xl bg-forest-deep p-5 text-paper">
        <h2 className="font-serif text-2xl text-white">How to get this help</h2>
        <dl className="mt-3 grid gap-3 text-sm md:grid-cols-2">
          {profile.applicationProcedures ? (
            <div>
              <dt className="font-bold text-white">Apply or call</dt>
              <dd>{profile.applicationProcedures}</dd>
            </div>
          ) : null}
          {profile.referralRequirements ? (
            <div>
              <dt className="font-bold text-white">Referral</dt>
              <dd>{profile.referralRequirements}</dd>
            </div>
          ) : null}
          {profile.requiredDocumentation ? (
            <div>
              <dt className="font-bold text-white">Documents</dt>
              <dd>{profile.requiredDocumentation}</dd>
            </div>
          ) : null}
          {profile.availabilityLabel !== "Not listed" || profile.cost ? (
            <div>
              <dt className="font-bold text-white">Availability and cost</dt>
              <dd>{[profile.availabilityLabel === "Not listed" ? null : profile.availabilityLabel, profile.cost].filter(Boolean).join(". ")}</dd>
            </div>
          ) : null}
        </dl>
        {profile.phone ? (
          <p className="mt-4 text-lg font-bold">
            <PhoneText value={profile.phone} />
          </p>
        ) : null}
      </section> : null}
      <div className="mt-4">
        <ResourceActions profile={profile} />
      </div>
      <h2 className="mt-10 font-serif text-3xl">Resource profile</h2>
      <dl className="mt-2">
        <Row label="Organization name" value={profile.organizationName} />
        <Row label="Program or service name" value={profile.programName} />
        <Row label="Resource description" value={profile.description} />
        <Row label="Primary category and subcategory" value={`${profile.primaryCategoryName} — ${profile.primarySubcategoryName}`} />
        <Row label="Additional service classifications" value={additional} />
        <Row label="Physical address" value={profile.address} />
        <Row label="County" value={profile.countyNames.join(", ") || null} />
        <Row label="Geographic service coverage" value={profile.coverageText} />
        <PhoneRow label="Telephone number" value={profile.phone} />
        <EmailRow value={profile.email} />
        <WebsiteRow value={profile.website} />
        <Row label="Hours of operation" value={profile.hours} />
        <Row label="Drop box" value={profile.dropBox} />
        <PhoneRow label="Phone lines" value={profile.phoneLines} />
        <Row label="Services provided" value={profile.servicesProvided} />
        <Row label="Populations served" value={profile.populationsServed} />
        <Row label="Age requirements" value={profile.ageRequirements} />
        <Row label="Eligibility criteria" value={profile.eligibility} />
        <Row label="Income requirements" value={profile.incomeRequirements} />
        <Row label="Cost of services" value={profile.cost} />
        <Row label="Required documentation" value={profile.requiredDocumentation} />
        <Row label="Application procedures" value={profile.applicationProcedures} />
        <Row label="Referral requirements" value={profile.referralRequirements} />
        <Row label="Appointment or walk-in availability" value={profile.availabilityLabel === "Not listed" ? null : profile.availabilityLabel} />
        <Row label="Accessibility accommodations" value={profile.accessibility} />
        <Row label="Languages available" value={profile.languages} />
        <Row label="Transportation considerations" value={profile.transportation} />
        {profile.badges.verifiedLabel ? null : (
          <Row label="Date of last verification" value={profile.lastVerified ? formatVerifiedDate(profile.lastVerified) : null} />
        )}
        <Row label="Current resource status" value={profile.badges.statusLabel} />
        <SourceRow value={profile.sourceUrl} />
      </dl>
      {profile.locations.length ? (
        <section className="mt-8">
          <h2 className="font-serif text-2xl">Service locations</h2>
          <ul className="mt-3 grid gap-3">
            {profile.locations.map((location) => (
              <li key={location.id} className="rounded-2xl border border-line bg-card p-4 text-sm">
                {location.name ? <p className="font-bold">{location.name}</p> : null}
                {location.address ? <p>{location.address}</p> : null}
                {location.phone ? (
                  <p className="mt-1">
                    Phone: <PhoneText value={location.phone} />
                  </p>
                ) : null}
                {location.hours ? <p className="mt-1">Hours: {location.hours}</p> : null}
                {location.accessibility ? <p className="mt-1">Accessibility: {location.accessibility}</p> : null}
                {location.transit ? <p className="mt-1">Transit: {location.transit}</p> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </article>
  );
}
