"use client";

import { useEffect, useId, useState } from "react";
import type { Category, County } from "@/lib/types";
import { AddResourceForm } from "./AddResourceForm";

export function AddResourceModal({
  categories,
  counties,
}: {
  categories: Category[];
  counties: County[];
}) {
  const [open, setOpen] = useState(false);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="min-h-11 rounded-full bg-[#0c4da2] px-4 text-sm font-bold text-white"
        onClick={() => setOpen(true)}
      >
        Add Resource
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#083a7d]/50 p-4" role="presentation" onClick={() => setOpen(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="my-6 w-full max-w-2xl rounded-3xl bg-white shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 px-5 pt-5">
              <h2 id={titleId} className="font-serif text-3xl text-[#0c4da2]">Add a resource</h2>
              <button type="button" className="min-h-11 rounded-full px-3 font-bold" onClick={() => setOpen(false)}>Close</button>
            </div>
            <p className="px-5 text-sm text-muted">Submissions wait for review. They are not added to the public directory automatically.</p>
            <div className="px-5 py-4">
              <AddResourceForm categories={categories} counties={counties} />
            </div>
            <div className="gold-bar rounded-b-3xl" />
          </div>
        </div>
      ) : null}
    </>
  );
}
