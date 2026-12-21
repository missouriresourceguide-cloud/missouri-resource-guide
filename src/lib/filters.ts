import synonymGroups from "../../data/synonyms.json";
import { normalizeText } from "./format";
import type { Category, County, DirectoryFilters, ResourceProfile, ScopeFilter } from "./types";
import {
  compareZipResults,
  isZipRadius,
  normalizeZip,
  zipIncludes,
  type ZipIndex,
} from "./zip-search";

type SynonymGroup = { terms: string[]; subcategories: string[]; label: string };

const GROUPS = synonymGroups as SynonymGroup[];

export const EMPTY_FILTERS: DirectoryFilters = {
  q: "",
  county: "",
  zip: "",
  radius: "near",
  category: "",
  subcategory: "",
  scope: "all",
  urgent: false,
  cost: "",
  availability: "",
  language: "",
  access: "",
  status: "",
};

function one(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw?.trim() ?? "";
}

export function parseFilters(
  params: Record<string, string | string[] | undefined>,
): DirectoryFilters {
  const scope = one(params.scope);
  const allowed: ScopeFilter[] = ["all", "local", "statewide", "federal"];
  const radius = one(params.radius);
  const zip = normalizeZip(one(params.zip) || one(params.place));
  return {
    q: one(params.q),
    county: one(params.county),
    zip,
    radius: isZipRadius(radius) ? radius : "near",
    category: one(params.category),
    subcategory: one(params.subcategory),
    scope: allowed.includes(scope as ScopeFilter) ? (scope as ScopeFilter) : "all",
    urgent: one(params.urgent) === "1",
    cost: "",
    availability: "",
    language: "",
    access: "",
    status: "",
  };
}

export function filtersToQuery(filters: DirectoryFilters, overrides: Partial<DirectoryFilters> = {}): string {
  const next = { ...filters, ...overrides };
  const params = new URLSearchParams();
  if (next.q) params.set("q", next.q);
  if (next.zip) params.set("zip", next.zip);
  else if (next.county) params.set("county", next.county);
  if (next.zip && next.radius !== "near") params.set("radius", next.radius);
  if (next.category) params.set("category", next.category);
  if (next.subcategory) params.set("subcategory", next.subcategory);
  if (next.scope !== "all") params.set("scope", next.scope);
  if (next.urgent) params.set("urgent", "1");
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function synonymMatches(query: string): { subcategories: Set<string>; labels: string[]; leftover: string[] } {
  const normalized = normalizeText(query);
  const padded = ` ${normalized} `;
  const labels: string[] = [];
  const subcategories = new Set<string>();
  let working = padded;
  const phrases = GROUPS.flatMap((group) => group.terms.map((term) => ({ term: normalizeText(term), group })))
    .filter((item) => item.term.length > 0)
    .sort((a, b) => b.term.length - a.term.length);
  for (const item of phrases) {
    const needle = ` ${item.term} `;
    if (working.includes(needle)) {
      item.group.subcategories.forEach((id) => subcategories.add(id));
      if (!labels.includes(item.group.label)) labels.push(item.group.label);
      working = working.replaceAll(needle, " ");
    }
  }
  const leftover = working.trim().split(/\s+/).filter(Boolean);
  return { subcategories, labels, leftover };
}

function haystack(profile: ResourceProfile, counties: County[]): string {
  const served = profile.coverageCountyIds
    .map((id) => counties.find((county) => county.id === id))
    .flatMap((county) => (county ? [county.name, county.shortName, ...county.aliases] : []));
  return normalizeText(
    [
      profile.organizationName,
      profile.programName,
      profile.description,
      profile.primaryCategoryName,
      profile.primarySubcategoryName,
      ...profile.additional.flatMap((item) => [item.categoryName, item.subcategoryName]),
      profile.servicesProvided,
      profile.eligibility,
      profile.populationsServed,
      profile.address,
      profile.coverageText,
      ...profile.keywords,
      ...served,
    ]
      .filter(Boolean)
      .join(" "),
  );
}

function textMatches(profile: ResourceProfile, tokens: string[], counties: County[]): boolean {
  if (tokens.length === 0) return false;
  const text = ` ${haystack(profile, counties)} `;
  return tokens.every((token) => text.includes(` ${token} `) || text.includes(token));
}

function classificationIds(profile: ResourceProfile): Set<string> {
  return new Set([
    profile.primarySubcategoryId,
    profile.primaryCategoryId,
    ...profile.additional.flatMap((item) => [item.subcategoryId, item.categoryId]),
  ]);
}

function queryMatches(profile: ResourceProfile, filters: DirectoryFilters, counties: County[]): boolean {
  if (!filters.q) return true;
  const { subcategories, leftover } = synonymMatches(filters.q);
  const ids = classificationIds(profile);
  const synonymHit = [...subcategories].some((id) => ids.has(id));
  const fullTokens = normalizeText(filters.q).split(" ").filter(Boolean);
  if (subcategories.size === 0) return textMatches(profile, fullTokens, counties);
  if (leftover.length === 0) return synonymHit || textMatches(profile, fullTokens, counties);
  return (synonymHit && textMatches(profile, leftover, counties)) || textMatches(profile, fullTokens, counties);
}

function geography(
  profile: ResourceProfile,
  filters: DirectoryFilters,
): "match" | "confirm" | "hide" {
  const county = filters.county;
  if (county && profile.suppressedCountyIds.includes(county)) return "hide";
  const listed = county ? profile.coverageCountyIds.includes(county) : false;
  const shared = profile.coverageScope === "statewide" || profile.coverageScope === "federal";
  if (!county) {
    if (filters.scope === "statewide") return profile.coverageScope === "statewide" ? "match" : "hide";
    if (filters.scope === "federal") return profile.coverageScope === "federal" ? "match" : "hide";
    if (filters.scope === "local") {
      return profile.coverageScope === "local" || profile.coverageScope === "regional" ? "match" : "hide";
    }
    return "match";
  }
  if (filters.scope === "statewide") return profile.coverageScope === "statewide" ? "match" : "hide";
  if (filters.scope === "federal") return profile.coverageScope === "federal" ? "match" : "hide";
  if (filters.scope === "local") return listed ? "match" : "hide";
  if (listed || shared) return "match";
  if (profile.unlistedRegional) return "confirm";
  return "hide";
}

function facetMatch(profile: ResourceProfile, filters: DirectoryFilters, categories: Category[]): boolean {
  const ids = classificationIds(profile);
  if (filters.subcategory && !ids.has(filters.subcategory)) return false;
  if (filters.category && !filters.subcategory) {
    const category = categories.find((item) => item.id === filters.category);
    const allowed = new Set<string>([filters.category, ...(category?.subcategories.map((item) => item.id) ?? [])]);
    if (![...ids].some((id) => allowed.has(id))) return false;
  }
  if (filters.urgent && !profile.badges.sameDay) return false;
  if (filters.cost === "free" && !profile.badges.free) return false;
  if (filters.availability && profile.availability !== filters.availability) return false;
  if (filters.language === "interpretation") {
    const languages = profile.languages?.toLowerCase() ?? "";
    if (!/interpret|translat/.test(languages)) return false;
  }
  if (filters.access === "listed" && !profile.accessibility) return false;
  if (filters.status) {
    if (filters.status !== "any" && profile.status !== filters.status) return false;
  } else if (profile.status === "closed") {
    return false;
  }
  return true;
}

/** Name used for alphabetical ordering: the program name shown as the listing title. */
function sortKey(profile: ResourceProfile): string {
  return (profile.programName || profile.organizationName || "").trim();
}

/** Case-insensitive A–Z comparison by listing name, then organization name, then id for a stable order. */
export function compareProfilesByName(a: ResourceProfile, b: ResourceProfile): number {
  return (
    sortKey(a).localeCompare(sortKey(b), "en", { sensitivity: "base" }) ||
    a.organizationName.trim().localeCompare(b.organizationName.trim(), "en", { sensitivity: "base" }) ||
    a.id.localeCompare(b.id)
  );
}

export type DirectoryResult = {
  matches: ResourceProfile[];
  confirmCoverage: ResourceProfile[];
  synonymLabels: string[];
  localCount: number;
};

export function searchDirectory(
  profiles: ResourceProfile[],
  filters: DirectoryFilters,
  counties: County[],
  categories: Category[],
  zipIndex?: ZipIndex | null,
): DirectoryResult {
  const synonyms = filters.q ? synonymMatches(filters.q).labels : [];
  const matches: ResourceProfile[] = [];
  const confirmCoverage: ResourceProfile[] = [];
  const zipRecord = filters.zip && zipIndex ? zipIndex.zips[filters.zip] : undefined;
  const homeCounties = new Set(zipRecord?.counties ?? []);
  for (const profile of profiles) {
    if (!facetMatch(profile, filters, categories) || !queryMatches(profile, filters, counties)) continue;
    if (zipRecord && zipIndex) {
      if (filters.county && profile.suppressedCountyIds.includes(filters.county)) continue;
      if (filters.scope === "statewide" && profile.coverageScope !== "statewide") continue;
      if (filters.scope === "federal" && profile.coverageScope !== "federal") continue;
      const included = zipIncludes(profile, zipRecord, filters.radius, zipIndex, filters.zip);
      const shared = profile.coverageScope === "statewide" || profile.coverageScope === "federal";
      if (filters.scope === "local" && shared) continue;
      if (included) matches.push(profile);
      else if (profile.unlistedRegional) confirmCoverage.push(profile);
      continue;
    }
    const place = geography(profile, filters);
    if (place === "match") matches.push(profile);
    if (place === "confirm") confirmCoverage.push(profile);
  }
  if (zipRecord && zipIndex) {
    matches.sort((a, b) => compareZipResults(a, b, filters.zip, zipIndex, homeCounties));
    confirmCoverage.sort(compareProfilesByName);
  } else {
    // County and keyword results stay A–Z by the resource name people see.
    matches.sort(compareProfilesByName);
    confirmCoverage.sort(compareProfilesByName);
  }
  const localCount = zipRecord
    ? matches.filter((profile) => profile.coverageCountyIds.some((id) => homeCounties.has(id))).length
    : filters.county
      ? matches.filter((profile) => profile.coverageCountyIds.includes(filters.county)).length
      : matches.filter((profile) => profile.coverageScope === "local" || profile.coverageScope === "regional").length;
  return { matches, confirmCoverage, synonymLabels: synonyms, localCount };
}

export function sensitiveView(filters: DirectoryFilters, profiles: ResourceProfile[]): boolean {
  if (["domestic-violence-services", "emergency-safety-services"].includes(filters.subcategory)) return true;
  if (/\b(domestic|violence|abuse|stalking)\b/i.test(filters.q)) return true;
  return profiles.some((profile) => profile.sensitive) && filters.subcategory !== "";
}
