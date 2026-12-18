import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, CORRECTIONS_EMAIL, EMERGENCY_LINE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Disclaimer",
  description:
    "The Missouri Resource Guide is general reference information. Confirm details with the provider before you go. It is not affiliated with listed organizations or the State of Missouri.",
  alternates: { canonical: "/disclaimer" },
};

const linkClass = "font-bold text-[#0c4da2] underline";

export default function DisclaimerPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-serif text-4xl text-[#083a7d]">Disclaimer</h1>
      <p className="mt-6 rounded-2xl bg-[#083a7d] px-4 py-4 text-lg font-bold text-white">{EMERGENCY_LINE}</p>
      <div className="mt-6 space-y-4">
        <h2 className="font-serif text-2xl text-[#0c4da2]">General information</h2>
        <p>
          The Missouri Resource Guide provides information for general reference only.
        </p>

        <h2 className="pt-2 font-serif text-2xl text-[#0c4da2]">Listings can change</h2>
        <p>
          Listings are checked against official sources and show a last-verified date. Services, hours, and eligibility can change after a listing is checked. Please confirm details with the provider before you go or apply.
        </p>

        <h2 className="pt-2 font-serif text-2xl text-[#0c4da2]">Not affiliated</h2>
        <p>
          This guide is not affiliated with or endorsed by the organizations it lists, or by the State of Missouri. A listing is not an endorsement or recommendation.
        </p>

        <h2 className="pt-2 font-serif text-2xl text-[#0c4da2]">Not professional advice</h2>
        <p>
          The guide is not legal or medical advice.
        </p>

        <h2 className="pt-2 font-serif text-2xl text-[#0c4da2]">Corrections</h2>
        <p>
          If something is wrong or missing, tell us at{" "}
          <a className={linkClass} href={`mailto:${CORRECTIONS_EMAIL}`}>{CORRECTIONS_EMAIL}</a> or through the{" "}
          <Link className={linkClass} href="/suggest">Add a resource</Link> page. Other questions:{" "}
          <a className={linkClass} href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      </div>
    </div>
  );
}
