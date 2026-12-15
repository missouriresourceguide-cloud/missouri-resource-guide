import type { AccessBadges as Badges } from "@/lib/types";

const chip = "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold";

export function AccessBadges({ badges }: { badges: Badges }) {
  const coverageClass =
    badges.coverage === "Statewide"
      ? "bg-forest text-white"
      : badges.coverage === "Federal"
        ? "bg-ink text-white"
        : badges.coverage === "Regional"
          ? "bg-[#f3e4c4] text-[#6a4512]"
          : "bg-paper-deep text-ink";
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Access details">
      <li className={`${chip} ${coverageClass}`}>{badges.coverage}</li>
      {badges.free ? <li className={`${chip} bg-[#e5f2ea] text-forest`}>Free</li> : null}
      {badges.walkIn ? <li className={`${chip} bg-[#f8e8df] text-clay`}>Walk-in</li> : null}
      {badges.noReferral ? <li className={`${chip} bg-[#e7f0ea] text-moss`}>No Referral Needed</li> : null}
      {badges.virtualPhone ? <li className={`${chip} bg-[#e5eef6] text-[#163e5c]`}>Virtual / Phone</li> : null}
      {badges.sameDay ? <li className={`${chip} bg-crisis text-white`}>{badges.sameDay}</li> : null}
      {badges.verifiedLabel ? <li className={`${chip} border border-line bg-card text-muted`}>{badges.verifiedLabel}</li> : null}
      {badges.statusLabel !== "Verified" ? <li className={`${chip} bg-paper-deep`}>{badges.statusLabel}</li> : null}
    </ul>
  );
}
