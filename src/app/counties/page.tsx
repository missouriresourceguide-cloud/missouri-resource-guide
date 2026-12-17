import type { Metadata } from "next";
import Link from "next/link";
import { getCounties, getProfiles } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Counties",
  description: "Browse community resources for all 114 Missouri counties and St. Louis City.",
  alternates: { canonical: "/counties" },
};

export default function CountiesPage() {
  const counties = getCounties();
  const profiles = getProfiles();
  const letters = [...new Set(counties.map((county) => county.name[0]))];
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-serif text-4xl">All Missouri counties and St. Louis City</h1>
      <p className="mt-3 max-w-3xl text-muted">
        114 counties and the independent City of St. Louis. Open a place to see local and regional programs, plus statewide and federal resources that serve it.
      </p>
      <nav aria-label="Alphabet" className="mt-4 flex flex-wrap gap-2">
        {letters.map((letter) => (
          <a key={letter} href={`#letter-${letter}`} className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white font-bold">
            {letter}
          </a>
        ))}
      </nav>
      {letters.map((letter) => (
        <section key={letter} id={`letter-${letter}`} className="mt-8">
          <h2 className="font-serif text-2xl">{letter}</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {counties
              .filter((county) => county.name.startsWith(letter))
              .map((county) => {
                const local = profiles.filter((profile) => profile.coverageCountyIds.includes(county.id)).length;
                return (
                  <li key={county.id}>
                    <Link href={`/counties/${county.id}`} className="block rounded-2xl border border-line bg-card px-4 py-3 hover:border-forest">
                      <span className="font-bold">{county.name}</span>
                      <span className="mt-1 block text-sm text-muted">
                        County seat {county.seat} · {local} local or regional {local === 1 ? "listing" : "listings"}
                      </span>
                    </Link>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
    </div>
  );
}
