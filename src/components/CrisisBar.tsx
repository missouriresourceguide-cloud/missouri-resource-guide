export function CrisisBar() {
  return (
    <div className="bg-[#083a7d] text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2 text-sm leading-snug">
        <p className="font-bold text-[#f7f1d7]">Urgent help</p>
        <a className="inline-flex min-h-11 items-center underline decoration-[#d4af37] underline-offset-2" href="tel:988">988 Suicide & Crisis Lifeline</a>
        <a className="inline-flex min-h-11 items-center underline decoration-[#d4af37] underline-offset-2" href="tel:211">211 Missouri</a>
        <a className="inline-flex min-h-11 items-center underline decoration-[#d4af37] underline-offset-2" href="tel:+18007997233">National Domestic Violence Hotline 1-800-799-7233</a>
        <a className="inline-flex min-h-11 items-center underline decoration-[#d4af37] underline-offset-2" href="tel:911">911</a>
      </div>
    </div>
  );
}
