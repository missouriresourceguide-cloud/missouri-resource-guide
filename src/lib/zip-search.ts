import type { County, ResourceProfile } from "./types";

export type ZipRadius = "county" | "near" | "15" | "25" | "neighbors";

export type ZipRecord = {
  lat: number;
  lng: number;
  counties: string[];
  city: string;
};

export type ZipIndex = {
  zips: Record<string, ZipRecord>;
  neighbors: Record<string, string[]>;
};

export type ZipDistance = {
  miles: number;
  zip: string;
  label: string;
};

export const ZIP_RADII: { value: ZipRadius; label: string }[] = [
  { value: "near", label: "This county + 15 miles" },
  { value: "county", label: "This county only" },
  { value: "15", label: "Within 15 miles" },
  { value: "25", label: "Within 25 miles" },
  { value: "neighbors", label: "Surrounding counties" },
];

export function isZipRadius(value: string): value is ZipRadius {
  return ZIP_RADII.some((item) => item.value === value);
}

export function normalizeZip(value: string): string {
  const digits = value.trim();
  return /^\d{5}$/.test(digits) ? digits : "";
}

export function haversineMiles(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (degrees: number) => (degrees * Math.PI) / 180;
  const earthMiles = 3958.8;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * earthMiles * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** 5-digit ZIPs already written in a verified physical address. Mailing-only addresses are ignored. */
export function physicalZips(address: string | null | undefined, index: ZipIndex): string[] {
  if (!address || /^mailing:/i.test(address.trim())) return [];
  const found = address.match(/\b\d{5}\b/g) ?? [];
  const unique: string[] = [];
  for (const zip of found) {
    if (index.zips[zip] && !unique.includes(zip)) unique.push(zip);
  }
  return unique;
}

export function listingDistance(
  profile: ResourceProfile,
  searchZip: string,
  index: ZipIndex,
): ZipDistance | null {
  const origin = index.zips[searchZip];
  if (!origin) return null;
  const zips = physicalZips(profile.address, index);
  if (zips.length === 0) return null;
  let best: ZipDistance | null = null;
  for (const zip of zips) {
    const point = index.zips[zip];
    const miles = zip === searchZip ? 0 : haversineMiles(origin.lat, origin.lng, point.lat, point.lng);
    if (!best || miles < best.miles) {
      best = {
        miles,
        zip,
        label: zip === searchZip ? `In ${searchZip}` : `~${Math.max(1, Math.round(miles))} mi`,
      };
    }
  }
  return best;
}

export function homeCountyIds(record: ZipRecord): string[] {
  return record.counties;
}

export function neighborCountyIds(record: ZipRecord, index: ZipIndex): string[] {
  const home = new Set(record.counties);
  const neighbors = new Set<string>();
  for (const countyId of record.counties) {
    for (const neighbor of index.neighbors[countyId] ?? []) {
      if (!home.has(neighbor)) neighbors.add(neighbor);
    }
  }
  return [...neighbors].sort();
}

function servesAny(profile: ResourceProfile, countyIds: Set<string>): boolean {
  return profile.coverageCountyIds.some((id) => countyIds.has(id));
}

function isShared(profile: ResourceProfile): boolean {
  return profile.coverageScope === "statewide" || profile.coverageScope === "federal";
}

export function zipIncludes(
  profile: ResourceProfile,
  record: ZipRecord,
  radius: ZipRadius,
  index: ZipIndex,
  searchZip: string,
): boolean {
  const home = new Set(record.counties);
  const servesHome = servesAny(profile, home);
  const shared = isShared(profile);
  const distance = listingDistance(profile, searchZip, index);
  if (radius === "county") return servesHome || shared;
  if (radius === "near") return servesHome || shared || Boolean(distance && distance.miles <= 15);
  if (radius === "15") return shared || Boolean(distance && distance.miles <= 15) || (!distance && servesHome);
  if (radius === "25") return shared || Boolean(distance && distance.miles <= 25) || (!distance && servesHome);
  const nearby = new Set([...home, ...neighborCountyIds(record, index)]);
  return shared || servesAny(profile, nearby);
}

export function compareZipResults(
  a: ResourceProfile,
  b: ResourceProfile,
  searchZip: string,
  index: ZipIndex,
  homeCounties: Set<string>,
): number {
  const da = listingDistance(a, searchZip, index);
  const db = listingDistance(b, searchZip, index);
  const group = (profile: ResourceProfile, distance: ZipDistance | null) => {
    if (distance) return 0;
    if (servesAny(profile, homeCounties)) return 1;
    return 2;
  };
  const ga = group(a, da);
  const gb = group(b, db);
  if (ga !== gb) return ga - gb;
  if (ga === 0 && da && db && da.miles !== db.miles) return da.miles - db.miles;
  return (
    a.programName.trim().localeCompare(b.programName.trim(), "en", { sensitivity: "base" }) ||
    a.organizationName.trim().localeCompare(b.organizationName.trim(), "en", { sensitivity: "base" }) ||
    a.id.localeCompare(b.id)
  );
}

export function countyNames(ids: string[], counties: County[]): string[] {
  return ids.map((id) => counties.find((county) => county.id === id)?.name ?? id);
}

export function matchCountyName(query: string, counties: County[]): County | undefined {
  const needle = query.trim().toLowerCase().replace(/\s+/g, " ");
  if (!needle) return undefined;
  return counties.find((county) => {
    const names = [county.id, county.name, county.shortName, `${county.shortName} county`, ...county.aliases];
    return names.some((name) => name.toLowerCase() === needle);
  });
}
