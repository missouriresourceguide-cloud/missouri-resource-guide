"use client";

import { useEffect, useRef, useState } from "react";
import type { Category, County } from "@/lib/types";
import { CONTACT_EMAIL } from "@/lib/site";

type Pair = { category: string; subcategory: string };

const EMPTY_PAIR: Pair = { category: "", subcategory: "" };

// Many mail apps and operating systems cut off very long mailto: links, so keep the
// encoded URL under a conservative limit. The copy-to-clipboard text always has everything.
const MAX_MAILTO_LENGTH = 1800;
const TRUNCATED_NOTE = "\n\n[Shortened for your email app. The full text is available with \"Copy submission details\" on the Add a resource form.]";

type Submission = {
  name: string;
  serviceAreaLabel: string;
  classifications: string[];
  streetAddress: string;
  city: string;
  phone: string;
  website: string;
  email: string;
  contactPerson: string;
  notes: string;
  description: string;
};

function areaLabel(serviceArea: string, counties: County[]) {
  if (serviceArea === "statewide") return "Statewide";
  if (serviceArea === "federal") return "Federal";
  if (serviceArea === "virtual") return "Virtual";
  return counties.find((county) => county.id === serviceArea)?.name ?? serviceArea;
}

function buildDetails(submission: Submission, notes: string, description: string) {
  const lines: [string, string][] = [
    ["Program / organization", submission.name],
    ["County / coverage", submission.serviceAreaLabel],
    ["Categories", submission.classifications.join("; ")],
    ["Street address", submission.streetAddress],
    ["City", submission.city],
    ["Phone", submission.phone],
    ["Website", submission.website],
    ["Email", submission.email],
    ["Contact person", submission.contactPerson],
    ["Eligibility, hours, and cost notes", notes],
    ["Description", description],
  ];
  const body = lines
    .filter(([, value]) => value.trim().length > 0)
    .map(([label, value]) => `${label}: ${value.trim()}`)
    .join("\n");
  return `Resource suggestion for the Missouri Resource Guide\n\n${body}\n`;
}

function mailtoUrl(subject: string, body: string) {
  // RFC 6068: line breaks in the body are encoded as %0D%0A.
  const crlfBody = body.replace(/\r?\n/g, "\r\n");
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(crlfBody)}`;
}

/** Builds the mailto: link, shortening notes (then the description) only if the link would be too long. */
function buildMailto(submission: Submission, subject: string) {
  const full = mailtoUrl(subject, buildDetails(submission, submission.notes, submission.description));
  if (full.length <= MAX_MAILTO_LENGTH) return { url: full, shortened: false };

  const shorten = (text: string, keep: number) =>
    keep >= text.length ? text : `${text.slice(0, keep).trimEnd()}…${TRUNCATED_NOTE}`;

  // Binary search for the longest notes text that fits.
  let notes = submission.notes;
  let description = submission.description;
  const fit = (make: (keep: number) => string, length: number) => {
    let low = 0;
    let high = length;
    while (low < high) {
      const mid = Math.ceil((low + high) / 2);
      if (mailtoUrl(subject, make(mid)).length <= MAX_MAILTO_LENGTH) low = mid;
      else high = mid - 1;
    }
    return low;
  };
  if (notes) {
    const keep = fit((k) => buildDetails(submission, shorten(notes, k), description), notes.length);
    notes = shorten(notes, keep);
  }
  if (mailtoUrl(subject, buildDetails(submission, notes, description)).length > MAX_MAILTO_LENGTH && description) {
    const keep = fit((k) => buildDetails(submission, notes, shorten(description, k)), description.length);
    description = shorten(description, keep);
  }
  return { url: mailtoUrl(subject, buildDetails(submission, notes, description)), shortened: true };
}

type Prepared = { mailto: string; subject: string; copyText: string; shortened: boolean };

export function AddResourceForm({
  categories,
  counties,
  onDone,
}: {
  categories: Category[];
  counties: County[];
  onDone?: () => void;
}) {
  const [name, setName] = useState("");
  const [serviceArea, setServiceArea] = useState("");
  const [pairs, setPairs] = useState<Pair[]>([EMPTY_PAIR]);
  const [streetAddress, setStreetAddress] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState("");
  const [email, setEmail] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [notes, setNotes] = useState("");
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [prepared, setPrepared] = useState<Prepared | null>(null);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const confirmationRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => () => { if (copyTimer.current) clearTimeout(copyTimer.current); }, []);

  useEffect(() => {
    const el = confirmationRef.current;
    if (!prepared || !el) return;
    el.focus({ preventScroll: true });
    // Scroll so the panel sits below the sticky site header (and fully in view inside the modal).
    const header = document.querySelector("header");
    const headerBottom = header ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
    const rect = el.getBoundingClientRect();
    let scroller: HTMLElement | null = el.parentElement;
    while (scroller && scroller !== document.body) {
      const overflowY = getComputedStyle(scroller).overflowY;
      if ((overflowY === "auto" || overflowY === "scroll") && scroller.scrollHeight > scroller.clientHeight) break;
      scroller = scroller.parentElement;
    }
    if (scroller && scroller !== document.body) {
      scroller.scrollTop += rect.top - scroller.getBoundingClientRect().top - 12;
    } else {
      window.scrollTo({ top: Math.max(0, window.scrollY + rect.top - headerBottom - 12) });
    }
  }, [prepared]);

  function updatePair(index: number, patch: Partial<Pair>) {
    setPairs((current) => current.map((pair, i) => (i === index ? { ...pair, ...patch } : pair)));
  }

  function categoryLabel(pair: Pair) {
    const category = categories.find((item) => item.id === pair.category);
    const subcategory = category?.subcategories.find((item) => item.id === pair.subcategory);
    if (!category) return "";
    return subcategory ? `${category.name} – ${subcategory.name}` : category.name;
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: string[] = [];
    const cleanName = name.trim();
    const cleanDescription = description.trim();
    const cleanWebsite = website.trim();
    const cleanEmail = email.trim();
    if (cleanName.length < 2) nextErrors.push("Enter the program or organization name.");
    if (!serviceArea) nextErrors.push("Choose a county, Statewide, Federal, or Virtual.");
    if (pairs.some((pair) => !pair.category || !pair.subcategory)) nextErrors.push("Choose a category and subcategory for each category row.");
    if (cleanWebsite && !/^https:\/\/.+/i.test(cleanWebsite)) nextErrors.push("Website must start with https://.");
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) nextErrors.push("Enter a valid email or leave it blank.");
    if (cleanDescription.length < 20) nextErrors.push("Describe the resource in at least 20 characters.");
    if (nextErrors.length) {
      setErrors(nextErrors);
      return;
    }
    setErrors([]);

    const submission: Submission = {
      name: cleanName,
      serviceAreaLabel: areaLabel(serviceArea, counties),
      classifications: pairs.map(categoryLabel).filter(Boolean),
      streetAddress: streetAddress.trim(),
      city: city.trim(),
      phone: phone.trim(),
      website: cleanWebsite,
      email: cleanEmail,
      contactPerson: contactPerson.trim(),
      notes: notes.trim(),
      description: cleanDescription,
    };
    const subject = `Resource Suggestion: ${submission.name} (${submission.serviceAreaLabel})`;
    const { url, shortened } = buildMailto(submission, subject);
    const copyText = `To: ${CONTACT_EMAIL}\nSubject: ${subject}\n\n${buildDetails(submission, submission.notes, submission.description)}`;

    setCopyState("idle");
    setPrepared({ mailto: url, subject, copyText, shortened });
    onDone?.();
    // Open the visitor's email app with the message pre-filled. Nothing is sent until they press Send.
    window.location.href = url;
  }

  async function copyDetails() {
    if (!prepared) return;
    let ok = false;
    try {
      await navigator.clipboard.writeText(prepared.copyText);
      ok = true;
    } catch {
      try {
        const area = document.createElement("textarea");
        area.value = prepared.copyText;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        ok = document.execCommand("copy");
        document.body.removeChild(area);
      } catch {
        ok = false;
      }
    }
    setCopyState(ok ? "copied" : "failed");
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopyState("idle"), 3000);
  }

  function reset() {
    setName("");
    setServiceArea("");
    setPairs([{ ...EMPTY_PAIR }]);
    setStreetAddress("");
    setCity("");
    setPhone("");
    setWebsite("");
    setEmail("");
    setContactPerson("");
    setNotes("");
    setDescription("");
    setErrors([]);
    setCopyState("idle");
    setPrepared(null);
  }

  if (prepared) {
    return (
      <div
        ref={confirmationRef}
        tabIndex={-1}
        role="status"
        aria-live="polite"
        className="rounded-2xl border border-[#0c4da2] bg-[#e6eef8] p-5 outline-none"
      >
        <h2 className="font-serif text-2xl text-[#083a7d]">Almost done: press Send in your email</h2>
        <p className="mt-2 break-words">
          Your email app should now open with a message to{" "}
          <a className="font-bold whitespace-nowrap text-[#0c4da2] underline" href={prepared.mailto}>{CONTACT_EMAIL}</a>{" "}
          already filled in. <strong>Press Send</strong> in your email app to send your suggestion. Nothing is sent until you do.
        </p>
        <p className="mt-2 break-words">
          If no email app opened, or you use webmail such as Gmail in a browser, copy the details below and paste them into a new email to{" "}
          <span className="font-bold whitespace-nowrap">{CONTACT_EMAIL}</span>.
        </p>
        {prepared.shortened ? (
          <p className="mt-2 text-sm">
            Your notes were long, so the email draft was shortened. Use &quot;Copy submission details&quot; to get the full text.
          </p>
        ) : null}
        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          <a
            href={prepared.mailto}
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#0c4da2] px-5 text-center font-bold text-white"
          >
            Open email app again
          </a>
          <button
            type="button"
            onClick={copyDetails}
            className="min-h-11 rounded-full border border-[#0c4da2] bg-white px-5 font-bold text-[#0c4da2]"
          >
            {copyState === "copied" ? "Copied!" : "Copy submission details"}
          </button>
          <button
            type="button"
            onClick={reset}
            className="min-h-11 rounded-full border border-line bg-white px-5 font-bold"
          >
            Submit another resource
          </button>
        </div>
        <p aria-live="polite" className="mt-2 min-h-5 text-sm font-bold text-[#083a7d]">
          {copyState === "copied"
            ? `Copied! Paste it into a new email to ${CONTACT_EMAIL}.`
            : copyState === "failed"
              ? `Copying didn\u2019t work in this browser. You can email your details to ${CONTACT_EMAIL}.`
              : ""}
        </p>
        <details className="mt-2 rounded-xl bg-white p-3 text-sm">
          <summary className="cursor-pointer font-bold">Show submission details</summary>
          <pre className="mt-2 whitespace-pre-wrap break-words font-sans">{prepared.copyText}</pre>
        </details>
        <p className="mt-3 text-sm text-muted">We review every suggestion before it&apos;s added.</p>
      </div>
    );
  }

  return (
    <form className="grid gap-3" onSubmit={submit}>
      <label className="text-sm font-bold">
        Program / organization name
        <input required value={name} onChange={(event) => setName(event.target.value)} className="mt-1 w-full rounded-xl border border-line px-3 py-2 font-normal" />
      </label>
      <label className="text-sm font-bold">
        County
        <select required value={serviceArea} onChange={(event) => setServiceArea(event.target.value)} className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 font-normal">
          <option value="">Choose a place or coverage</option>
          <option value="statewide">Statewide</option>
          <option value="federal">Federal</option>
          <option value="virtual">Virtual</option>
          {counties.map((county) => (
            <option key={county.id} value={county.id}>{county.name}</option>
          ))}
        </select>
      </label>
      <fieldset className="grid gap-3 rounded-2xl border border-line p-3">
        <legend className="px-1 text-sm font-bold">Categories</legend>
        {pairs.map((pair, index) => {
          const subs = categories.find((category) => category.id === pair.category)?.subcategories ?? [];
          return (
            <div key={index} className="grid gap-2 sm:grid-cols-2">
              <label className="text-sm font-bold">
                Category {index + 1}
                <select
                  required
                  value={pair.category}
                  onChange={(event) => updatePair(index, { category: event.target.value, subcategory: "" })}
                  className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 font-normal"
                >
                  <option value="">Choose</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
              </label>
              <label className="text-sm font-bold">
                Subcategory {index + 1}
                <select
                  required
                  value={pair.subcategory}
                  onChange={(event) => updatePair(index, { subcategory: event.target.value })}
                  className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 font-normal"
                >
                  <option value="">Choose</option>
                  {subs.map((sub) => (
                    <option key={sub.id} value={sub.id}>{sub.name}</option>
                  ))}
                </select>
              </label>
            </div>
          );
        })}
        <button
          type="button"
          className="min-h-11 justify-self-start rounded-full border border-[#0c4da2] px-4 text-sm font-bold text-[#0c4da2]"
          onClick={() => setPairs((current) => [...current, { ...EMPTY_PAIR }])}
        >
          This resource has multiple categories
        </button>
      </fieldset>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-bold">Street address<input value={streetAddress} onChange={(event) => setStreetAddress(event.target.value)} className="mt-1 w-full rounded-xl border border-line px-3 py-2 font-normal" /></label>
        <label className="text-sm font-bold">City<input value={city} onChange={(event) => setCity(event.target.value)} className="mt-1 w-full rounded-xl border border-line px-3 py-2 font-normal" /></label>
        <label className="text-sm font-bold">Phone<input value={phone} onChange={(event) => setPhone(event.target.value)} className="mt-1 w-full rounded-xl border border-line px-3 py-2 font-normal" /></label>
        <label className="text-sm font-bold">Website<input type="url" value={website} onChange={(event) => setWebsite(event.target.value)} className="mt-1 w-full rounded-xl border border-line px-3 py-2 font-normal" /></label>
        <label className="text-sm font-bold">Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 w-full rounded-xl border border-line px-3 py-2 font-normal" /></label>
        <label className="text-sm font-bold">Contact person<input value={contactPerson} onChange={(event) => setContactPerson(event.target.value)} className="mt-1 w-full rounded-xl border border-line px-3 py-2 font-normal" /></label>
      </div>
      <label className="text-sm font-bold">
        Eligibility, hours, and cost notes
        <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={3} className="mt-1 w-full rounded-xl border border-line px-3 py-2 font-normal" />
      </label>
      <label className="text-sm font-bold">
        Description
        <textarea required value={description} onChange={(event) => setDescription(event.target.value)} rows={4} className="mt-1 w-full rounded-xl border border-line px-3 py-2 font-normal" />
      </label>
      {errors.length ? (
        <ul role="alert" className="list-disc rounded-xl bg-[#f8e8ea] px-6 py-3 text-sm">
          {errors.map((error) => <li key={error}>{error}</li>)}
        </ul>
      ) : null}
      <button type="submit" className="min-h-11 rounded-full bg-[#0c4da2] px-5 font-bold text-white">
        Open pre-filled email
      </button>
      <p className="text-sm text-muted break-words">
        Submitting opens a pre-filled email to <span className="font-bold whitespace-nowrap">{CONTACT_EMAIL}</span> in your email app, and you press Send.
        If you use webmail, you can copy the details instead. Nothing is sent until you send the email.
      </p>
    </form>
  );
}
