import { telHref } from "@/lib/format";
import type { ResourceProfile } from "@/lib/types";
import { AccessBadges } from "./AccessBadges";
import { QuickExit } from "./QuickExit";
import { ResourceActions } from "./ResourceActions";

function Row({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <div className="grid gap-1 border-b border-line py-3 sm:grid-cols-[16rem_1fr]">
      <dt className="text-sm font-bold">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

export function ProfileView({ profile }: { profile: ResourceProfile }) {
  const phone = telHref(profile.phone);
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
            {phone ? <a className="underline" href={phone}>{profile.phone}</a> : profile.phone}
          </p>
        ) : null}
      </section> : null}
      <div className="mt-4">
        <ResourceActions profile={profile} />
      </div>
      <h2 className="mt-10 font-serif text-3xl">Resource profile</h2>
      <dl className="mt-2">
        <Row label="1. Organization name" value={profile.organizationName} />
        <Row label="2. Program or service name" value={profile.programName} />
        <Row label="3. Resource description" value={profile.description} />
        <Row label="4. Primary category and subcategory" value={`${profile.primaryCategoryName} — ${profile.primarySubcategoryName}`} />
        <Row label="5. Additional service classifications" value={additional} />
        <Row label="6. Physical address" value={profile.address} />
        <Row label="7. County" value={profile.countyNames.join(", ") || null} />
        <Row label="8. Geographic service coverage" value={profile.coverageText} />
        <Row label="9. Telephone number" value={profile.phone} />
        <Row label="10. Email address" value={profile.email} />
        <Row label="11. Official website" value={profile.website} />
        <Row label="12. Hours of operation" value={profile.hours} />
        <Row label="Drop box" value={profile.dropBox} />
        <Row label="Phone lines" value={profile.phoneLines} />
        <Row label="13. Services provided" value={profile.servicesProvided} />
        <Row label="14. Populations served" value={profile.populationsServed} />
        <Row label="15. Age requirements" value={profile.ageRequirements} />
        <Row label="16. Eligibility criteria" value={profile.eligibility} />
        <Row label="17. Income requirements" value={profile.incomeRequirements} />
        <Row label="18. Cost of services" value={profile.cost} />
        <Row label="19. Required documentation" value={profile.requiredDocumentation} />
        <Row label="20. Application procedures" value={profile.applicationProcedures} />
        <Row label="21. Referral requirements" value={profile.referralRequirements} />
        <Row label="22. Appointment or walk-in availability" value={profile.availabilityLabel === "Not listed" ? null : profile.availabilityLabel} />
        <Row label="23. Accessibility accommodations" value={profile.accessibility} />
        <Row label="24. Languages available" value={profile.languages} />
        <Row label="25. Transportation considerations" value={profile.transportation} />
        <Row label="26. Date of last verification" value={profile.lastVerified} />
        <Row label="27. Current resource status" value={profile.badges.statusLabel} />
        <Row label="Source URL" value={profile.sourceUrl} />
      </dl>
      {profile.locations.length ? (
        <section className="mt-8">
          <h2 className="font-serif text-2xl">Service locations</h2>
          <ul className="mt-3 grid gap-3">
            {profile.locations.map((location) => (
              <li key={location.id} className="rounded-2xl border border-line bg-card p-4 text-sm">
                {location.name ? <p className="font-bold">{location.name}</p> : null}
                {location.address ? <p>{location.address}</p> : null}
                {location.phone ? <p className="mt-1">Phone: {location.phone}</p> : null}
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
