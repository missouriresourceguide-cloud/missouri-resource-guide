import type { Metadata } from "next";
import Link from "next/link";
import { getCounties, getDirectorySummary } from "@/lib/catalog";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/** Structured data about the site itself. It describes no individual provider. */
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      inLanguage: "en-US",
      publisher: { "@id": `${SITE_URL}/#organization` },
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/resources?q={search_term_string}` },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/icon.svg`,
    },
  ],
};

const formatCount = (value: number) => value.toLocaleString("en-US");

export default function HomePage() {
  const counties = getCounties();
  const summary = getDirectorySummary();
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <p className="text-sm font-bold tracking-[0.14em] text-[#b08c1e] uppercase">Start with a place</p>
      <h1 className="mt-2 max-w-3xl font-serif text-4xl leading-tight text-[#083a7d] md:text-6xl">Find help in your Missouri county.</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        Choose one of 114 counties or St. Louis City. Statewide and federal programs stay in the list with local ones. Search still works if you already know a name or an everyday word.
      </p>
      <form action="/resources" method="get" className="mt-6" role="search">
        <label htmlFor="q" className="text-sm font-bold text-[#083a7d]">Search</label>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <input id="q" name="q" placeholder="food stamps, eviction, diapers, 988" className="min-h-12 flex-1 rounded-full border border-[#d5e0ef] bg-white px-5 shadow-sm" />
          <button className="min-h-12 rounded-full bg-[#d4af37] px-6 font-bold text-[#1c1916]" type="submit">Search</button>
        </div>
      </form>
      <form action="/resources" method="get" className="mt-8 rounded-3xl bg-white p-5 shadow-sm md:p-8">
        <h2 className="font-serif text-3xl text-[#0c4da2]">Select a county</h2>
        <label htmlFor="county" className="mt-4 block text-sm font-bold">County or St. Louis City</label>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          <select id="county" name="county" required className="min-h-12 flex-1 rounded-2xl border border-[#d5e0ef] bg-white px-4" defaultValue="adair">
            {counties.map((county) => (
              <option key={county.id} value={county.id}>{county.name}</option>
            ))}
          </select>
          <button className="min-h-12 rounded-full bg-[#0c4da2] px-6 font-bold text-white" type="submit">Show resources</button>
        </div>
        <p className="mt-3 text-sm text-muted">
          Covers all {counties.filter((county) => county.kind === "county").length} Missouri counties and{" "}
          {counties.filter((county) => county.kind === "independent-city").map((county) => county.name).join(", ")}, with{" "}
          {formatCount(summary.publishedPrograms)} programs, including {formatCount(summary.sharedPrograms)} statewide and federal ones.
        </p>
      </form>
      <p className="mt-6 text-sm">
        <Link href="/counties" className="font-bold text-[#0c4da2] underline">Browse all counties and St. Louis City</Link>
      </p>
    </div>
  );
}
