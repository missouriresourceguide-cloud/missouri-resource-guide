"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { matchCountyName, normalizeZip } from "@/lib/zip-search";
import type { County } from "@/lib/types";

export function PlaceFinder({ counties }: { counties: County[] }) {
  const router = useRouter();
  const [place, setPlace] = useState("");
  const [error, setError] = useState("");

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const value = place.trim();
    const zip = normalizeZip(value);
    if (zip) {
      router.push(`/resources?zip=${zip}`);
      return;
    }
    const county = matchCountyName(value, counties);
    if (county) {
      router.push(`/resources?county=${county.id}`);
      return;
    }
    setError("Enter a Missouri county, St. Louis City, or a 5-digit Missouri ZIP code.");
  }

  return (
    <form onSubmit={submit} className="mt-8 rounded-3xl bg-white p-5 shadow-sm md:p-8">
      <h2 className="font-serif text-3xl text-[#0c4da2]">Select a county or ZIP code</h2>
      <label htmlFor="place" className="mt-4 block text-sm font-bold">
        County or Missouri ZIP code
      </label>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <input
          id="place"
          name="place"
          value={place}
          onChange={(event) => {
            setPlace(event.target.value);
            setError("");
          }}
          placeholder="Search by county or Missouri ZIP code (e.g., 63129)"
          className="min-h-12 flex-1 rounded-2xl border border-[#d5e0ef] bg-white px-4"
          autoComplete="postal-code"
        />
        <button className="min-h-12 rounded-full bg-[#0c4da2] px-6 font-bold text-white" type="submit">
          Show resources
        </button>
      </div>
      {error ? (
        <p className="mt-3 text-sm font-bold text-[#083a7d]" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}
