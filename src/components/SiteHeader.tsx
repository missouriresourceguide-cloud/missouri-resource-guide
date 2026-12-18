"use client";

import Link from "next/link";
import { useState } from "react";
import { CONTACT_EMAIL, DISCLAIMER, EMERGENCY_LINE, generalCorrectionMailto } from "@/lib/site";
import type { Category, County } from "@/lib/types";
import { AddResourceModal } from "./AddResourceModal";
import { MissouriMark } from "./MissouriMark";

export function SiteHeader({ categories, counties }: { categories: Category[]; counties: County[] }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="no-print sticky top-0 z-40 bg-white shadow-sm">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
        <Link href="/" className="flex min-w-0 flex-1 items-center gap-2">
          <MissouriMark className="h-9 w-10 shrink-0 sm:h-11 sm:w-12" />
          <span className="text-base font-bold leading-tight text-[#0c4da2] sm:text-xl">Missouri Resource Guide</span>
        </Link>
        <nav className="ml-auto hidden items-center gap-1 lg:flex" aria-label="Primary">
          <Link href="/" className="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-bold text-[#083a7d]">Home</Link>
          <Link href="/resources" className="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-bold text-[#083a7d]">Find Resources</Link>
          <AddResourceModal categories={categories} counties={counties} />
          <Link href="/about" className="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-bold text-[#083a7d]">About</Link>
        </nav>
        <button
          type="button"
          className="ml-auto min-h-11 shrink-0 rounded-full border border-[#d5e0ef] px-4 font-bold text-[#083a7d] lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
      {open ? (
        <nav id="mobile-nav" className="grid gap-2 border-t border-[#e6eef8] px-4 py-3 lg:hidden" aria-label="Mobile">
          <Link href="/" className="rounded-xl px-3 py-3 font-bold" onClick={() => setOpen(false)}>Home</Link>
          <Link href="/resources" className="rounded-xl px-3 py-3 font-bold" onClick={() => setOpen(false)}>Find Resources</Link>
          <AddResourceModal categories={categories} counties={counties} />
          <Link href="/about" className="rounded-xl px-3 py-3 font-bold" onClick={() => setOpen(false)}>About</Link>
        </nav>
      ) : null}
      <div className="gold-bar" />
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="no-print mt-16 bg-[#083a7d] text-white">
      <div className="mx-auto max-w-6xl px-4 py-8 text-sm">
        <p className="text-lg font-bold text-[#f7f1d7]">{EMERGENCY_LINE}</p>
        <p className="mt-3 max-w-3xl text-white/90">{DISCLAIMER}</p>
        <nav className="mt-5 flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:gap-x-5" aria-label="Footer">
          <Link href="/" className="inline-flex min-h-11 items-center font-bold underline">Home</Link>
          <Link href="/resources" className="inline-flex min-h-11 items-center font-bold underline">Find Resources</Link>
          <Link href="/about" className="inline-flex min-h-11 items-center font-bold underline">About</Link>
          <Link href="/privacy" className="inline-flex min-h-11 items-center font-bold underline">Privacy</Link>
          <Link href="/disclaimer" className="inline-flex min-h-11 items-center font-bold underline">Disclaimer</Link>
          <a className="inline-flex min-h-11 items-center font-bold underline" href={generalCorrectionMailto()}>Suggest a correction</a>
          <a className="inline-flex min-h-11 items-center font-bold underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </nav>
        <p className="mt-4">© 2026 Missouri Resource Guide</p>
      </div>
    </footer>
  );
}
