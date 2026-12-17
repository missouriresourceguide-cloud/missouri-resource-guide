import type { Metadata } from "next";
import { CONTACT_EMAIL, DISCLAIMER, EMERGENCY_LINE } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "The Missouri Resource Guide is a free statewide directory of community resources for all 114 Missouri counties and St. Louis City. It is independent and is not a government website.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-serif text-4xl text-[#083a7d]">About the Missouri Resource Guide</h1>
      <p className="mt-6 rounded-2xl bg-[#083a7d] px-4 py-4 text-lg font-bold text-white">{EMERGENCY_LINE}</p>
      <div className="mt-6 space-y-4">
        <h2 className="font-serif text-2xl text-[#0c4da2]">What this guide is</h2>
        <p>
          The Missouri Resource Guide is a free statewide directory of community resources. It covers all 114 Missouri counties and St. Louis City, plus programs that serve the whole state or come from a federal source. You can start with a place, browse by need, or search with everyday words.
        </p>
        <h2 className="pt-2 font-serif text-2xl text-[#0c4da2]">How listings are verified</h2>
        <p>
          Listings come from official and primary sources, such as an agency’s own page or a government directory. Each published listing keeps a source link and a last-verified date. Hours, eligibility, cost, and addresses that were not confirmed are left blank.
        </p>
        <h2 className="pt-2 font-serif text-2xl text-[#0c4da2]">Independent</h2>
        <p>
          This guide is an independent project. It is not a government website, and it is not operated by the State of Missouri.
        </p>
        <h2 className="pt-2 font-serif text-2xl text-[#0c4da2]">Disclaimer</h2>
        <p>{DISCLAIMER}</p>
        <p>
          Contact: <a className="font-bold text-[#0c4da2] underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </p>
      </div>
    </div>
  );
}
