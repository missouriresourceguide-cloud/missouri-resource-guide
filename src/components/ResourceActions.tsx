"use client";

import { useState } from "react";
import { referralText } from "@/lib/profile";
import type { ResourceProfile } from "@/lib/types";
import { useReferral } from "./ReferralProvider";

export function ResourceActions({ profile }: { profile: ResourceProfile }) {
  const referral = useReferral();
  const [copied, setCopied] = useState(false);
  const saved = referral.has(profile.id);

  async function copyInfo() {
    try {
      await navigator.clipboard.writeText(referralText(profile));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="no-print flex flex-wrap gap-2">
      <button type="button" className="min-h-11 rounded-full bg-forest px-4 text-sm font-bold text-white" onClick={() => referral.toggle(profile.id)}>
        {saved ? "Remove from referral list" : "Add to referral list"}
      </button>
      <button type="button" className="min-h-11 rounded-full border border-line bg-white px-4 text-sm font-bold" onClick={copyInfo}>
        {copied ? "Copied" : "Copy referral info"}
      </button>
    </div>
  );
}
