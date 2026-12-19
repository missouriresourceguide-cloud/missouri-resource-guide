import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, CORRECTIONS_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "How the Missouri Resource Guide handles information: no accounts, a referral list saved only in your browser, cookieless visit counts, and what happens to suggestions you send.",
  alternates: { canonical: "/privacy" },
};

const linkClass = "font-bold text-[#0c4da2] underline";

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-serif text-4xl text-[#083a7d]">Privacy</h1>
      <p className="mt-3 text-muted">Last updated December 19, 2026</p>
      <div className="mt-6 space-y-4">
        <p>
          The Missouri Resource Guide is a free directory. You do not need an account to use it, and the site has no sign-up.
        </p>

        <h2 className="pt-2 font-serif text-2xl text-[#0c4da2]">Your referral list and searches</h2>
        <p>
          Resources you add to your referral list are saved in your own browser&apos;s local storage. The list stays on your device and is not sent to us. It stays there until you clear the list or clear your browser&apos;s data.
        </p>
        <p>
          Search runs in your browser. When you search or filter, the words and filters you choose appear in the page address, for example /resources?q=food. If you use &quot;Copy share link&quot; on the referral page, the link includes the IDs of the resources on that list, so anyone you give the link to can see those resources.
        </p>

        <h2 className="pt-2 font-serif text-2xl text-[#0c4da2]">Suggestions and corrections</h2>
        <p>
          The Add a resource form on the <Link className={linkClass} href="/suggest">Add a resource</Link> page and in the Add Resource window does not send what you enter to our servers. Instead, it prepares a pre-filled email to{" "}
          <a className={linkClass} href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> in your own email app, containing the details you typed, such as the program or organization name, county, categories, street address, city, phone, website, email, contact person, notes, and description. You can also copy those details to paste into an email yourself. A suggestion reaches us only if you send that email, and it is not stored on this website&apos;s servers.
        </p>
        <p>
          &quot;Suggest a correction&quot; links on the site open your own email app, addressed to{" "}
          <a className={linkClass} href={`mailto:${CORRECTIONS_EMAIL}`}>{CORRECTIONS_EMAIL}</a>, so a correction is sent only if you send that email. Messages sent to{" "}
          <a className={linkClass} href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> or {CORRECTIONS_EMAIL} are forwarded to the guide&apos;s Gmail inbox.
        </p>
        <p>Please don&apos;t include sensitive personal information in a form or email.</p>

        <h2 className="pt-2 font-serif text-2xl text-[#0c4da2]">Visit counts</h2>
        <p>
          The site uses Cloudflare Web Analytics to count visits and see which pages are used. It does not use cookies and does not collect personal information.
        </p>

        <h2 className="pt-2 font-serif text-2xl text-[#0c4da2]">Hosting and cookies</h2>
        <p>
          The site is hosted by Vercel. Like most web hosts, Vercel keeps standard server logs of requests, which can include information such as your IP address, browser type, and the page address requested.
        </p>
        <p>This site does not set cookies of its own.</p>

        <h2 className="pt-2 font-serif text-2xl text-[#0c4da2]">Links to other sites</h2>
        <p>
          Listings link to other websites, such as a provider&apos;s own page. Some listings also show a Quick exit button that opens weather.com. Those sites have their own privacy practices.
        </p>

        <h2 className="pt-2 font-serif text-2xl text-[#0c4da2]">Questions</h2>
        <p>
          Questions about privacy: <a className={linkClass} href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </p>
        <p>
          See also the <Link className={linkClass} href="/disclaimer">disclaimer</Link>.
        </p>
      </div>
    </div>
  );
}
