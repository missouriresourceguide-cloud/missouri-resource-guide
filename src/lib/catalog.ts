import fs from "node:fs";
import path from "node:path";
import taxonomyJson from "../../data/taxonomy.json";
import countyJson from "../../data/counties.json";
import { loadPublishedDirectory } from "../../scripts/county-pack.mjs";
import { buildProfile } from "./profile";
import type { Category, County, Organization, Program, ResourceProfile, ServiceLocation } from "./types";

const DATA = path.join(process.cwd(), "data");

function readImports(): { organizations: Organization[]; locations: ServiceLocation[]; programs: Program[] } {
  const dir = path.join(DATA, "imports");
  const extra = { organizations: [] as Organization[], locations: [] as ServiceLocation[], programs: [] as Program[] };
  if (!fs.existsSync(dir)) return extra;
  for (const file of fs.readdirSync(dir).filter((name) => name.endsWith(".json")).sort()) {
    const parsed = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")) as {
      organizations?: Organization[];
      locations?: ServiceLocation[];
      programs?: Program[];
    };
    extra.organizations.push(...(parsed.organizations ?? []));
    extra.locations.push(...(parsed.locations ?? []));
    extra.programs.push(...(parsed.programs ?? []));
  }
  return extra;
}

export function getCategories(): Category[] {
  return taxonomyJson.categories as Category[];
}

export function getCounties(): County[] {
  return countyJson as County[];
}

export function getCounty(id: string): County | undefined {
  return getCounties().find((county) => county.id === id);
}

export function getCategory(id: string): Category | undefined {
  return getCategories().find((category) => category.id === id);
}

type DirectoryRecords = {
  organizations: Organization[];
  locations: ServiceLocation[];
  programs: Program[];
  countyNames: string[];
  listingCount: number;
  hiddenBackboneRecords: number;
  publishedPrograms: number;
  sharedPrograms: number;
  countyCounts: Record<string, number>;
  minCounty: { id: string; count: number } | null;
  maxCounty: { id: string; count: number } | null;
  backboneFiles: string[];
};

let directoryCache: DirectoryRecords | undefined;

function loadDirectory(): DirectoryRecords {
  if (directoryCache) return directoryCache;
  directoryCache = buildDirectory();
  return directoryCache;
}

function buildDirectory(): DirectoryRecords {
  const imported = readImports();
  const published = loadPublishedDirectory(DATA) as DirectoryRecords;
  const organizations = new Map<string, Organization>();
  const locations = new Map<string, ServiceLocation>();
  const programs = new Map<string, Program>();
  for (const org of [...published.organizations, ...imported.organizations]) {
    if (!organizations.has(org.id)) organizations.set(org.id, org);
  }
  for (const location of [...published.locations, ...imported.locations]) {
    if (!locations.has(location.id)) locations.set(location.id, location);
  }
  for (const program of [...published.programs, ...imported.programs]) {
    if (program.coverage?.scope === "statewide" || program.coverage?.scope === "federal") {
      if (program.sourceKind !== "statewide") continue;
    }
    if (!programs.has(program.id)) programs.set(program.id, program);
  }
  return {
    ...published,
    organizations: [...organizations.values()],
    locations: [...locations.values()],
    programs: [...programs.values()],
  };
}

export function getDirectorySummary() {
  const directory = loadDirectory();
  const shared = directory.programs.filter(
    (program) => program.coverage.scope === "statewide" || program.coverage.scope === "federal",
  ).length;
  return {
    verifiedCounties: directory.countyNames.length,
    countyNames: directory.countyNames,
    countyProgramListings: directory.listingCount,
    sharedPrograms: shared,
    publishedPrograms: directory.programs.length,
    hiddenBackboneRecords: directory.hiddenBackboneRecords,
    minCounty: directory.minCounty,
    maxCounty: directory.maxCounty,
  };
}

let profilesCache: ResourceProfile[] | undefined;

export function getProfiles(): ResourceProfile[] {
  if (profilesCache) return profilesCache;
  profilesCache = buildProfiles();
  return profilesCache;
}

function buildProfiles(): ResourceProfile[] {
  const directory = loadDirectory();
  const counties = getCounties();
  const categories = getCategories();
  const organizations = new Map(directory.organizations.map((org) => [org.id, org]));
  return directory.programs.flatMap((program) => {
    const organization = organizations.get(program.organizationId);
    if (!organization) return [];
    return [buildProfile(program, organization, directory.locations, counties, categories)];
  });
}

export function getProfile(id: string): ResourceProfile | undefined {
  return getProfiles().find((profile) => profile.id === id);
}
