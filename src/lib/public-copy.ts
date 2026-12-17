import { blank } from "./format";
import type { CoverageScope, County } from "./types";

const PROVENANCE =
  /geocoder|u\.s\. census|census geocoder|data set|data file|mapped to|does not state|listed in the|listed in hud|listed by the|public directory|contact report|hrsa data|hrsa-reported|hud lists|hud's pha|dwd list|location page:|ma4 lists|assigned service area|not itemized|mosilc directory|counties served per|missouri dss lists|feeding missouri lists|directory lists|dps (victim|directory|office)|phone_confirmed|field_sources|coverage_basis|backbone_source|provider_kind|verification note/i;

const CITATION_SENTENCE =
  /listed in the|listed in hud|listed by the|listed as a|data set|data file|public directory|contact report|geocoder|does not state|mapped to the|dmh-listed|dbh service area|hud's pha/i;

function tidy(value: string): string {
  return value
    .replace(/\s+([.,;])/g, "$1")
    .replace(/\(\s*\)/g, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+\./g, ".")
    .replace(/^\s*[.,;]+\s*/, "")
    .replace(/[ \t]+$/g, "")
    .replace(/\.{2,}/g, ".")
    .trim();
}

function sentences(value: string): string[] {
  return value
    .split(/(?<=\.)\s+(?=[A-Z])/)
    .map((sentence) => tidy(sentence))
    .filter(Boolean);
}

export function looksLikeProvenance(value: string | null | undefined): boolean {
  return Boolean(value && PROVENANCE.test(value));
}

export function placeLabel(county: County): string {
  if (county.kind === "independent-city") return county.name;
  if (/county county$/i.test(county.name)) {
    return /county$/i.test(county.shortName) ? county.shortName : `${county.shortName} County`;
  }
  return county.name;
}

function joinPlaces(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
}

export function publicCoverageText(
  scope: CoverageScope,
  places: string[],
  rawLabel: string | null,
): string {
  const label = blank(rawLabel);
  if ((scope === "statewide" || scope === "federal") && label && !looksLikeProvenance(label)) return label;
  if (scope === "statewide") return "Serves every Missouri county";
  if (scope === "federal") return "Available in every Missouri county";
  if (places.length === 1) return `Serves ${places[0]}`;
  if (places.length === 0) return scope === "regional" ? "Serves multiple Missouri counties" : "Local";
  if (places.length <= 4) return `Serves ${joinPlaces(places)}`;
  return `Serves ${places.length} Missouri counties`;
}

function placeholder(value: string): boolean {
  return /^(program )?(services|types|hours|eligibility|cost|documentation|information).{0,40}not listed$/i.test(value)
    || (/not listed|not itemized|no information|information not listed/i.test(value) && value.length < 80);
}

export function publicDetail(value: string | null | undefined): string | null {
  const text = blank(value);
  if (!text || placeholder(text)) return null;
  const cleaned = tidy(
    plainWording(text)
      .replace(/\s*\(HRSA-reported\)/gi, "")
      .replace(/\s*\(listed in the DSS guide\)/gi, "")
      .replace(/\s*\(per [^)]{0,160}\)/gi, "")
      .replace(/\s*\(DHSS\)/g, ""),
  );
  if (!cleaned || placeholder(cleaned)) return null;
  return cleaned;
}

function takeField(text: string, label: string): { value: string | null; rest: string } {
  const pattern = new RegExp(`${label}:\\s*([^.]+)\\.?`, "i");
  const match = text.match(pattern);
  if (!match) return { value: null, rest: text };
  const value = match[1].trim();
  const rest = tidy(text.replace(match[0], " "));
  return { value: placeholder(value) ? null : value, rest };
}

function publicDropBox(value: string | null): string | null {
  if (!value) return null;
  const text = value.trim().replace(/\.$/, "");
  if (/^(no drop box|no dropbox|none|no|n\/a|na|not available|not listed|none available|-+|—)$/i.test(text)) return null;
  if (/^(drop box|yes|available)$/i.test(text)) return "Available";
  return text;
}

/** Dataset-style notes and source tags that should not appear in public copy. */
function plainWording(value: string): string {
  return value
    .replace(/\s*\(\s*DESE\s+\d{4}\s*[–-]\s*\d{2,4}\s+list\s*\)/gi, "")
    .replace(/\(\s*DHSS list\s*;\s*offerings vary by AAA\s*\)/gi, "(offerings vary by AAA)")
    .replace(/\s*\(\s*DHSS list\s*\)/gi, "")
    .replace(/\s*\(\s*HRSA-reported\s*\)/gi, "")
    .replace(/\bHRSA-funded health center\b/gi, "Federally funded health center")
    .replace(
      /\b(?:(\d+)\s+)?active permanent service delivery (?:site\(s\)|sites|site)/gi,
      (_, count: string | undefined) => `${count ? `${count} ` : ""}permanent service ${count === "1" ? "site" : "sites"}`,
    )
    .replace(/\s*\(\s*HRSA Health Center Program grantee\s*\)/gi, "")
    .replace(/\bThe DSS guide also points to\b/gi, "The state resource guide also points to")
    .replace(/\s*\(\s*named in the DSS guide as ([^)]*)\)/gi, " ($1)")
    .replace(/\s*\(\s*(?:per|listed in|listed on) (?:the )?DSS\b[^)]*\)/gi, "")
    .replace(/,\s*per (?:the )?DSS\b(?=\s*[).;,]|$)/gi, "")
    .replace(/\s*\(\s*state license record\s*\)/gi, "")
    .replace(/\s*\(\s*see (?:the )?source\b[^)]*\)/gi, "")
    .replace(/\s*\(\s*see site\s*\)/gi, "");
}

function cleanSentence(sentence: string): string | null {
  const cleaned = tidy(
    plainWording(sentence)
      .replace(/\bMissouri DMH-listed\s+/gi, "")
      .replace(/\s+for DBH service area\(s\)[^.]*/gi, "")
      .replace(/\s*Legal name:[^.]*/gi, "")
      .replace(/,?\s*per the HRSA\b[^.]*data file\.?/gi, "")
      .replace(/\s*\(listed in the DSS guide\)/gi, "")
      .replace(/\s*\(HRSA-reported\)/gi, "")
      .replace(/\s*\(per [^)]{0,160}\)/gi, "")
      .replace(/\s*\(DHSS\)/g, "")
      .replace(/\s*\(HUD PHA\s+MO\d+\)/gi, "")
      .replace(/(\d+) active permanent service delivery site\(s\)/gi, (_, count: string) =>
        `${count} active permanent service delivery ${count === "1" ? "site" : "sites"}`,
      ),
  );
  if (!cleaned || CITATION_SENTENCE.test(cleaned)) return null;
  if (/\b(public housing agency|hud pha)\s+mo\d+/i.test(cleaned)) return null;
  if (/\(HUD PHA\s+MO\d+\)/i.test(sentence) && !/\b(administers|offers|provides|serves|helps|operates|includes)\b/i.test(cleaned)) {
    return null;
  }
  return cleaned;
}

export type PublicDescription = {
  description: string | null;
  dropBox: string | null;
  services: string | null;
  phoneLines: string | null;
};

export function presentDescription(value: string | null | undefined): PublicDescription {
  const original = blank(value);
  if (!original) return { description: null, dropBox: null, services: null, phoneLines: null };
  const drop = takeField(original, "Drop box");
  const types = takeField(drop.rest, "Program types");
  const lines = takeField(types.rest, "Phone lines");
  const kept = sentences(lines.rest).map(cleanSentence).filter((sentence): sentence is string => Boolean(sentence));
  const description = blank(tidy(kept.join(" ")));
  return {
    description,
    dropBox: publicDropBox(drop.value),
    services: types.value,
    phoneLines: lines.value,
  };
}
