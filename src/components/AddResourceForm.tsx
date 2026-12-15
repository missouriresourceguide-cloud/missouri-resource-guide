"use client";

import { useState } from "react";
import type { Category, County } from "@/lib/types";

type Pair = { category: string; subcategory: string };

const EMPTY_PAIR: Pair = { category: "", subcategory: "" };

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
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function updatePair(index: number, patch: Partial<Pair>) {
    setPairs((current) => current.map((pair, i) => (i === index ? { ...pair, ...patch } : pair)));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setErrors([]);
    const response = await fetch("/api/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        serviceArea,
        classifications: pairs,
        streetAddress,
        city,
        phone,
        website,
        email,
        contactPerson,
        notes,
        description,
      }),
    });
    const payload = (await response.json()) as { id?: string; errors?: string[]; error?: string };
    setPending(false);
    if (!response.ok) {
      setErrors(payload.errors ?? [payload.error ?? "The submission could not be saved."]);
      return;
    }
    setConfirmation(payload.id ?? "saved");
    onDone?.();
  }

  if (confirmation) {
    return (
      <div role="status" className="rounded-2xl border border-[#0c4da2] bg-[#e6eef8] p-5">
        <h2 className="font-serif text-2xl text-[#083a7d]">Submission received</h2>
        <p className="mt-2">
          Thank you. This suggestion is in the review queue as <span className="font-bold">{confirmation}</span> with status pending review.
          It is not in the public directory until someone verifies it against a live source.
        </p>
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
      <button type="submit" disabled={pending} className="min-h-11 rounded-full bg-[#0c4da2] px-5 font-bold text-white disabled:opacity-60">
        {pending ? "Saving…" : "Submit for review"}
      </button>
    </form>
  );
}
