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

export type PhoneSegment = { text: string; href: string | null };

// A 10-digit US number, optionally with a leading 1, or the short codes 211/988/911.
const PHONE_PATTERN =
  /(?<![\d-])(?:\+?1[\s.-]?)?(?:\(\d{3}\)[\s.-]?|\d{3}[\s./-]?)(?:\d{3}|[A-Z]{3,4})[\s.-]?(?:\d{4}|[A-Z]{4})(?![\dA-Za-z])|(?<!\d)\d{10}(?!\d)|(?<![\d-])(?:2-1-1|9-8-8|9-1-1|211|988|911)(?!\d)/g;

const VANITY_DIGITS: Record<string, string> = {
  a: "2", b: "2", c: "2", d: "3", e: "3", f: "3", g: "4", h: "4", i: "4", j: "5", k: "5", l: "5",
  m: "6", n: "6", o: "6", p: "7", q: "7", r: "7", s: "7", t: "8", u: "8", v: "8", w: "9", x: "9", y: "9", z: "9",
};

 /** Like digitsOf, but also converts vanity letters (e.g. 827-READ) to their keypad digits. */
function dialDigits(value: string): string {
  return value.replace(/[A-Za-z]/g, (letter) => VANITY_DIGITS[letter.toLowerCase()] ?? "").replace(/\D/g, "");
}

/**
 * Splits a phone field into plain-text and callable segments, keeping the displayed text unchanged.
 * Each 10-digit number (or 211/988/911) becomes a tel: link, even when the field also has
 * an extension, a contact name, or several numbers.
 */
export function splitPhoneText(phone: string | null | undefined): PhoneSegment[] {
  if (!phone) return [];
  const segments: PhoneSegment[] = [];
  let last = 0;
  for (const match of phone.matchAll(PHONE_PATTERN)) {
    const start = match.index ?? 0;
    const text = match[0];
    const digits = dialDigits(text);
    let href: string | null = null;
    if (["211", "988", "911"].includes(digits)) href = `tel:${digits}`;
    else if (digits.length === 10) href = `tel:+1${digits}`;
    else if (digits.length === 11 && digits.startsWith("1")) href = `tel:+${digits}`;
    if (!href) continue;
    if (start > last) segments.push({ text: phone.slice(last, start), href: null });
    segments.push({ text, href });
    last = start + text.length;
  }
  if (last < phone.length) segments.push({ text: phone.slice(last), href: null });
  if (!segments.length) segments.push({ text: phone, href: null });
  return segments;
}

export function hasCallablePhone(phone: string | null | undefined): boolean {
  return splitPhoneText(phone).some((segment) => segment.href);
}

/** Returns an http(s) URL safe to use as a link href, or null if the stored value is not a usable web address. */
export function webHref(value: string | null | undefined): string | null {
  const text = value?.trim();
  if (!text || /\s/.test(text)) return null;
  try {
    const url = new URL(text);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

const EMAIL_PATTERN = /[^\s@;,()]+@[^\s@;,()]+\.[A-Za-z]{2,}/g;

/** Splits an email field into plain text and mailto: links, keeping the displayed text unchanged. */
export function splitEmailText(value: string | null | undefined): PhoneSegment[] {
  if (!value) return [];
  const segments: PhoneSegment[] = [];
  let last = 0;
  for (const match of value.matchAll(EMAIL_PATTERN)) {
    const start = match.index ?? 0;
    if (start > last) segments.push({ text: value.slice(last, start), href: null });
    segments.push({ text: match[0], href: `mailto:${match[0]}` });
    last = start + match[0].length;
  }
  if (last < value.length) segments.push({ text: value.slice(last), href: null });
  return segments;
}

/** True when a source URL is a raw data file (CSV download or ArcGIS query) rather than a readable page. */
export function isDatasetSource(url: string): boolean {
  return /\.csv(\?|$)/i.test(url) || /\/query\?/i.test(url) || /arcgis\/rest\/services/i.test(url);
}

export function datasetSourceLabel(url: string): string {
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (host === "mo.gov" || host.endsWith(".mo.gov")) return "Source data (state dataset)";
    if (host.endsWith(".gov")) return "Source data (government dataset)";
  } catch {
    // fall through
  }
  return "Source data (dataset)";
}
