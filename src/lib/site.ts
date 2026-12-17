/** Public contact address. Used on the About page, in the footer, and for general mail. */
export const CONTACT_EMAIL = "contact@missouriresourceguide.org";

/** Address for listing corrections. Used by every suggest-a-correction link. */
export const CORRECTIONS_EMAIL = "corrections@missouriresourceguide.org";

/** Canonical public address of the site (no trailing slash). */
export const SITE_URL = "https://missouriresourceguide.org";

export const SITE_NAME = "Missouri Resource Guide";

export const SITE_DESCRIPTION =
  "Find community resources in all 114 Missouri counties and St. Louis City. Search by need, county, and plain language, then build a referral list.";

export const EMERGENCY_LINE =
  "In an emergency call 911. For a mental health crisis, call or text 988.";

export const DISCLAIMER =
  "The Missouri Resource Guide is information only. Listings can change. Call the provider to confirm hours, eligibility, and other details before you go. This is not legal, medical, or other professional advice. A listing here is not an endorsement.";

export function countyLabel(name: string): string {
  return /county county$/i.test(name) ? name.replace(/ county$/i, "") : name;
}

export function correctionMailto(programName: string, countyName: string, programId: string): string {
  const subject = `Correction: ${programName} (${countyName}) [${programId}]`;
  return `mailto:${CORRECTIONS_EMAIL}?subject=${encodeURIComponent(subject)}`;
}

export function generalCorrectionMailto(): string {
  return `mailto:${CORRECTIONS_EMAIL}?subject=${encodeURIComponent("Suggest a correction — Missouri Resource Guide")}`;
}
