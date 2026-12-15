"use client";

import { useId, useState } from "react";

const OPTIONS = [
  "Name",
  "Address",
  "Phone",
  "Website",
  "Hours",
  "Eligibility",
  "Categories",
  "Closed/No Longer Operating",
  "Other",
];

export function CorrectionDialog({ programId, programName }: { programId: string; programName: string }) {
  const [open, setOpen] = useState(false);
  const [fields, setFields] = useState<string[]>([]);
  const [details, setDetails] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const titleId = useId();

  function toggle(option: string) {
    setFields((current) => (current.includes(option) ? current.filter((item) => item !== option) : [...current, option]));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    const response = await fetch("/api/corrections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ programId, fields, details, name, email }),
    });
    const payload = (await response.json()) as { id?: string; errors?: string[]; error?: string };
    setPending(false);
    if (!response.ok) {
      setErrors(payload.errors ?? [payload.error ?? "The correction could not be saved."]);
      return;
    }
    setConfirmation(payload.id ?? "saved");
  }

  return (
    <>
      <button type="button" className="min-h-11 rounded-full border border-[#0c4da2] px-4 text-sm font-bold text-[#0c4da2]" onClick={() => setOpen(true)}>
        Suggest a Correction
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#083a7d]/50 p-4" onClick={() => setOpen(false)}>
          <div role="dialog" aria-modal="true" aria-labelledby={titleId} className="my-8 w-full max-w-lg rounded-3xl bg-white p-5 shadow-xl" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-start justify-between gap-3">
              <h2 id={titleId} className="font-serif text-2xl text-[#0c4da2]">Suggest a correction</h2>
              <button type="button" className="font-bold" onClick={() => setOpen(false)}>Close</button>
            </div>
            <p className="mt-1 text-sm text-muted">{programName}</p>
            {confirmation ? (
              <p role="status" className="mt-4 rounded-2xl bg-[#e6eef8] p-4">
                Correction {confirmation} is in the review queue. The public listing stays as published until it is verified.
              </p>
            ) : (
              <form className="mt-4 grid gap-3" onSubmit={submit}>
                <fieldset>
                  <legend className="text-sm font-bold">What needs updating?</legend>
                  <div className="mt-2 grid gap-2">
                    {OPTIONS.map((option) => (
                      <label key={option} className="flex min-h-11 items-center gap-2 text-sm">
                        <input type="checkbox" checked={fields.includes(option)} onChange={() => toggle(option)} />
                        {option}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <label className="text-sm font-bold">
                  Describe the fix
                  <textarea required value={details} onChange={(event) => setDetails(event.target.value)} rows={4} className="mt-1 w-full rounded-xl border border-line px-3 py-2 font-normal" />
                </label>
                <label className="text-sm font-bold">
                  Your name (optional)
                  <input value={name} onChange={(event) => setName(event.target.value)} className="mt-1 w-full rounded-xl border border-line px-3 py-2 font-normal" />
                </label>
                <label className="text-sm font-bold">
                  Your email (optional)
                  <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 w-full rounded-xl border border-line px-3 py-2 font-normal" />
                </label>
                {errors.length ? (
                  <ul role="alert" className="list-disc px-5 text-sm">
                    {errors.map((error) => <li key={error}>{error}</li>)}
                  </ul>
                ) : null}
                <button type="submit" disabled={pending} className="min-h-11 rounded-full bg-[#0c4da2] font-bold text-white">
                  {pending ? "Saving…" : "Send correction"}
                </button>
              </form>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
