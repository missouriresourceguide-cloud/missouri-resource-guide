import type { Availability, VerificationStatus } from "./types";

const EMPTY_TEXT = /^(n\/a|n\.a\.|na|none|null|undefined|tbd|unknown|not available|not listed|-+|—)$/i;

export function blank(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  if (!trimmed || EMPTY_TEXT.test(trimmed)) return null;
  return trimmed;
}

const SMALL_WORDS = new Set(["of", "the", "and", "for", "a", "an", "in", "on", "at", "to", "by"]);
const ACRONYMS = new Set([
  "FQHC", "HIV", "AIDS", "HUD", "WIC", "SNAP", "LIHEAP", "TANF", "LLC", "PHA", "CDC", "HHS", "USDA",
  "SSA", "SSI", "SSDI", "EBT", "WIOA", "AAA", "OAA", "ADRC", "HRSA", "DMH", "DSS", "FSD", "DESE",
  "DYS", "DHSS", "MODOT", "OATS", "NAMI", "PTSD", "ADA", "IDEA", "GED", "ESL", "VITA", "EITC",
  "FEMA", "SBA", "SBDC", "VA", "US", "USA", "MO", "II", "III", "IV", "VI", "VII", "VIII", "IX",
  "HCC", "CIL", "ILRC", "PACE", "SHIP", "RSVP", "VFW", "CMCA", "MMLS",
]);

export function displayOrganizationName(name: string): string {
  if (!name || /[a-z]/.test(name)) return name;
  const tokens = name.split(/(\s+)/);
  const wordIndexes = tokens.flatMap((token, index) => (/\S/.test(token) ? [index] : []));
  return tokens
    .map((token, index) => {
      if (!/\S/.test(token)) return token;
      const firstWord = index === wordIndexes[0];
      const lastWord = index === wordIndexes[wordIndexes.length - 1];
      return token
        .split("-")
        .map((piece, pieceIndex) => {
          const core = piece.replace(/[^A-Za-z0-9]/g, "");
          if (!core) return piece;
          if (ACRONYMS.has(core.toUpperCase())) return piece.replace(core, core.toUpperCase());
          const lower = piece.toLowerCase();
          if (!firstWord && !lastWord && pieceIndex === 0 && SMALL_WORDS.has(core.toLowerCase())) return lower;
          return lower.replace(/[a-z]/, (letter) => letter.toUpperCase());
        })
        .join("-");
    })
    .join("");
}

export function telHref(phone: string | null): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, "");
  if (digits === "211" || digits === "988") return `tel:${digits}`;
  if (digits.length === 10) return `tel:+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `tel:+${digits}`;
  return null;
}

export function formatVerifiedDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function statusLabel(status: VerificationStatus): string {
  switch (status) {
    case "verified":
      return "Verified";
    case "needs_review":
      return "Needs Review";
    case "temporarily_unavailable":
      return "Temporarily Unavailable";
    case "closed":
      return "Closed";
  }
}

export function availabilityLabel(value: Availability): string {
  switch (value) {
    case "walk-in":
      return "Walk-in";
    case "appointment":
      return "Appointment";
    case "both":
      return "Walk-in or appointment";
    case "phone-online":
      return "Phone or online";
    case "not-listed":
      return "Not listed";
  }
}

export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/\./g, "")
    .replace(/saint/g, "st")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

export function referralNeeded(text: string | null): boolean | null {
  if (!text) return null;
  const value = text.toLowerCase();
  if (
    /no (professional )?referral is required|anyone can report|you can apply on your own|no outside referral/.test(
      value,
    )
  ) {
    return false;
  }
  if (/require a referral|referral is required|commitment is required|application assistant/.test(value)) {
    return true;
  }
  return null;
}

export function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}
