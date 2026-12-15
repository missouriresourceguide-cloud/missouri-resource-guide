"use client";

import { useMemo, useState } from "react";
import { csvEscape } from "@/lib/format";
import type { Category, County } from "@/lib/types";

type Draft = Record<string, string>;

const EMPTY: Draft = {
  organizationName: "",
  programName: "",
  description: "",
  primaryCategory: "",
  primarySubcategory: "",
  additional: "",
  address: "",
  county: "",
  coverageScope: "local",
  coverageCounties: "",
  phone: "",
  email: "",
  website: "",
  hours: "",
  servicesProvided: "",
  populationsServed: "",
  ageRequirements: "",
  eligibility: "",
  incomeRequirements: "",
  cost: "",
  requiredDocumentation: "",
  applicationProcedures: "",
  referralRequirements: "",
  availability: "",
  accessibility: "",
  languages: "",
  transportation: "",
  lastVerified: "",
  status: "needs_review",
  sourceUrl: "",
  submitterName: "",
  submitterEmail: "",
  submitterOrganization: "",
};

function Field({
  name,
  label,
  value,
  onChange,
  required = false,
  textarea = false,
  type = "text",
}: {
  name: string;
  label: string;
  value: string;
  onChange: (name: string, value: string) => void;
  required?: boolean;
  textarea?: boolean;
  type?: string;
}) {
  const id = `suggest-${name}`;
  const className = "mt-1 w-full rounded-xl border border-line bg-white px-3 py-2";
  return (
    <label className="block text-sm font-bold" htmlFor={id}>
      {label}
      {required ? " *" : ""}
      {textarea ? (
        <textarea id={id} name={name} required={required} value={value} rows={4} className={className} onChange={(event) => onChange(name, event.target.value)} />
      ) : (
        <input id={id} name={name} type={type} required={required} value={value} className={className} onChange={(event) => onChange(name, event.target.value)} />
      )}
    </label>
  );
}

export function SuggestForm({ categories, counties }: { categories: Category[]; counties: County[] }) {
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [errors, setErrors] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const subs = categories.find((item) => item.id === draft.primaryCategory)?.subcategories ?? [];

  function update(name: string, value: string) {
    setDraft((current) => ({ ...current, [name]: value }));
    setReady(false);
  }

  const payload = useMemo(() => {
    const blankToNull = (value: string) => (value.trim() ? value.trim() : null);
    return {
      organizationName: draft.organizationName.trim(),
      programName: draft.programName.trim(),
      description: draft.description.trim(),
      primaryCategory: draft.primaryCategory,
      primarySubcategory: draft.primarySubcategory,
      additionalClassifications: draft.additional.trim() || null,
      address: blankToNull(draft.address),
      locationCounty: draft.county || null,
      coverageScope: draft.coverageScope,
      coverageCounties: draft.coverageCounties.trim() || null,
      phone: blankToNull(draft.phone),
      email: blankToNull(draft.email),
      website: blankToNull(draft.website),
      hours: blankToNull(draft.hours),
      servicesProvided: blankToNull(draft.servicesProvided),
      populationsServed: blankToNull(draft.populationsServed),
      ageRequirements: blankToNull(draft.ageRequirements),
      eligibility: blankToNull(draft.eligibility),
      incomeRequirements: blankToNull(draft.incomeRequirements),
      cost: blankToNull(draft.cost),
      requiredDocumentation: blankToNull(draft.requiredDocumentation),
      applicationProcedures: blankToNull(draft.applicationProcedures),
      referralRequirements: blankToNull(draft.referralRequirements),
      availability: draft.availability || null,
      accessibility: blankToNull(draft.accessibility),
      languages: blankToNull(draft.languages),
      transportation: blankToNull(draft.transportation),
      lastVerified: draft.lastVerified || null,
      verificationStatus: draft.status,
      sourceUrl: draft.sourceUrl.trim() || null,
      submitterName: draft.submitterName.trim(),
      submitterEmail: draft.submitterEmail.trim(),
      submitterOrganization: blankToNull(draft.submitterOrganization),
    };
  }, [draft]);

  function validate() {
    const next: string[] = [];
    if (draft.organizationName.trim().length < 2) next.push("Enter the organization name.");
    if (draft.programName.trim().length < 2) next.push("Enter the program or service name.");
    if (draft.description.trim().length < 20) next.push("Describe the service in at least 20 characters.");
    if (!draft.primaryCategory || !draft.primarySubcategory) next.push("Choose a category and subcategory.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.submitterEmail)) next.push("Enter a valid submitter email.");
    if (draft.website && !/^https:\/\/.+/i.test(draft.website.trim())) next.push("Website must start with https://");
    if (draft.sourceUrl && !/^https:\/\/.+/i.test(draft.sourceUrl.trim())) next.push("Source URL must start with https://");
    if (draft.phone && draft.phone.replace(/\D/g, "").length < 3) next.push("Phone number looks incomplete.");
    setErrors(next);
    setReady(next.length === 0);
    return next.length === 0;
  }

  function download(kind: "json" | "csv") {
    if (!validate()) return;
    const content =
      kind === "json"
        ? JSON.stringify(payload, null, 2)
        : [
            Object.keys(payload).join(","),
            Object.values(payload)
              .map((value) => csvEscape(value ?? ""))
              .join(","),
          ].join("\n");
    const blob = new Blob([content], { type: kind === "json" ? "application/json" : "text/csv" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `mrg-resource-suggestion.${kind}`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        validate();
      }}
    >
      <Field name="organizationName" label="Organization name" required value={draft.organizationName} onChange={update} />
      <Field name="programName" label="Program or service name" required value={draft.programName} onChange={update} />
      <Field name="description" label="Resource description" required textarea value={draft.description} onChange={update} />
      <div className="grid gap-4 md:grid-cols-2">
        <label className="text-sm font-bold">
          Primary category *
          <select className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2" value={draft.primaryCategory} onChange={(event) => update("primaryCategory", event.target.value)} required>
            <option value="">Choose</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-bold">
          Primary subcategory *
          <select className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2" value={draft.primarySubcategory} onChange={(event) => update("primarySubcategory", event.target.value)} required>
            <option value="">Choose</option>
            {subs.map((sub) => (
              <option key={sub.id} value={sub.id}>{sub.name}</option>
            ))}
          </select>
        </label>
      </div>
      <Field name="additional" label="Additional classifications (category:subcategory, separated by |)" value={draft.additional} onChange={update} />
      <Field name="address" label="Physical address" value={draft.address} onChange={update} />
      <label className="text-sm font-bold">
        County of the physical location
        <select className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2" value={draft.county} onChange={(event) => update("county", event.target.value)}>
          <option value="">Not listed</option>
          {counties.map((county) => (
            <option key={county.id} value={county.id}>{county.name}</option>
          ))}
        </select>
      </label>
      <label className="text-sm font-bold">
        Geographic service coverage
        <select className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2" value={draft.coverageScope} onChange={(event) => update("coverageScope", event.target.value)}>
          <option value="local">Local</option>
          <option value="regional">Regional</option>
          <option value="statewide">Statewide</option>
          <option value="federal">Federal</option>
        </select>
      </label>
      <Field name="coverageCounties" label="Counties served (slugs separated by |, if local or regional)" value={draft.coverageCounties} onChange={update} />
      <div className="grid gap-4 md:grid-cols-2">
        <Field name="phone" label="Telephone number" value={draft.phone} onChange={update} />
        <Field name="email" label="Email address" type="email" value={draft.email} onChange={update} />
      </div>
      <Field name="website" label="Official website" type="url" value={draft.website} onChange={update} />
      <Field name="hours" label="Hours of operation" value={draft.hours} onChange={update} />
      <Field name="servicesProvided" label="Services provided" textarea value={draft.servicesProvided} onChange={update} />
      <Field name="populationsServed" label="Populations served" value={draft.populationsServed} onChange={update} />
      <Field name="ageRequirements" label="Age requirements" value={draft.ageRequirements} onChange={update} />
      <Field name="eligibility" label="Eligibility criteria" textarea value={draft.eligibility} onChange={update} />
      <Field name="incomeRequirements" label="Income requirements" value={draft.incomeRequirements} onChange={update} />
      <Field name="cost" label="Cost of services" value={draft.cost} onChange={update} />
      <Field name="requiredDocumentation" label="Required documentation" textarea value={draft.requiredDocumentation} onChange={update} />
      <Field name="applicationProcedures" label="Application procedures" textarea value={draft.applicationProcedures} onChange={update} />
      <Field name="referralRequirements" label="Referral requirements" value={draft.referralRequirements} onChange={update} />
      <label className="text-sm font-bold">
        Appointment or walk-in availability
        <select className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2" value={draft.availability} onChange={(event) => update("availability", event.target.value)}>
          <option value="">Not listed</option>
          <option value="walk-in">Walk-in</option>
          <option value="appointment">Appointment</option>
          <option value="both">Walk-in or appointment</option>
          <option value="phone-online">Phone or online</option>
        </select>
      </label>
      <Field name="accessibility" label="Accessibility accommodations" value={draft.accessibility} onChange={update} />
      <Field name="languages" label="Languages available" value={draft.languages} onChange={update} />
      <Field name="transportation" label="Transportation considerations" value={draft.transportation} onChange={update} />
      <div className="grid gap-4 md:grid-cols-2">
        <Field name="lastVerified" label="Date of last verification" type="date" value={draft.lastVerified} onChange={update} />
        <label className="text-sm font-bold">
          Current resource status
          <select className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2" value={draft.status} onChange={(event) => update("status", event.target.value)}>
            <option value="verified">Verified</option>
            <option value="needs_review">Needs Review</option>
            <option value="temporarily_unavailable">Temporarily Unavailable</option>
            <option value="closed">Closed</option>
          </select>
        </label>
      </div>
      <Field name="sourceUrl" label="Source URL where you verified the details" type="url" value={draft.sourceUrl} onChange={update} />
      <fieldset className="grid gap-4 rounded-2xl border border-line p-4">
        <legend className="px-2 font-bold">Your contact information</legend>
        <Field name="submitterName" label="Your name" required value={draft.submitterName} onChange={update} />
        <Field name="submitterEmail" label="Your email" required type="email" value={draft.submitterEmail} onChange={update} />
        <Field name="submitterOrganization" label="Your organization" value={draft.submitterOrganization} onChange={update} />
      </fieldset>
      {errors.length ? (
        <div role="alert" className="rounded-2xl border border-crisis bg-[#f8e8ea] p-4 text-sm">
          <ul className="list-disc pl-5">{errors.map((error) => <li key={error}>{error}</li>)}</ul>
        </div>
      ) : null}
      {ready ? (
        <div className="rounded-2xl border border-line bg-paper p-4">
          <p className="font-bold">Preview ready</p>
          <p className="mt-1 text-sm text-muted">This stays in your browser. Download the file and send it to the directory owner. Nothing is submitted to a server.</p>
          <pre className="mt-3 max-h-64 overflow-auto rounded-xl bg-white p-3 text-xs">{JSON.stringify(payload, null, 2)}</pre>
        </div>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <button type="submit" className="min-h-11 rounded-full bg-forest px-5 font-bold text-white">Check suggestion</button>
        <button type="button" className="min-h-11 rounded-full border border-line bg-white px-5 font-bold" onClick={() => download("json")}>Download JSON</button>
        <button type="button" className="min-h-11 rounded-full border border-line bg-white px-5 font-bold" onClick={() => download("csv")}>Download CSV</button>
      </div>
    </form>
  );
}
