import fs from "node:fs";
import path from "node:path";
import { loadPublishedDirectory } from "./county-pack.mjs";
import { buildProfile } from "../src/lib/profile";
import { searchDirectory, EMPTY_FILTERS } from "../src/lib/filters";
import { listingDistance, type ZipIndex } from "../src/lib/zip-search";
import type { Category, County, Organization, Program, ServiceLocation } from "../src/lib/types";

const root = path.join(path.dirname(new URL(import.meta.url).pathname), "..");
const read = (name: string) => JSON.parse(fs.readFileSync(path.join(root, name), "utf8"));

const counties = read("data/counties.json") as County[];
const categories = (read("data/taxonomy.json") as { categories: Category[] }).categories;
const zipIndex = read("data/missouri-zips.json") as ZipIndex;
const published = loadPublishedDirectory(path.join(root, "data"));
const organizations = new Map((published.organizations as Organization[]).map((org) => [org.id, org]));
const profiles = (published.programs as Program[]).flatMap((program) => {
  const organization = organizations.get(program.organizationId);
  if (!organization) return [];
  return [buildProfile(program, organization, published.locations as ServiceLocation[], counties, categories)];
});

function search(zip: string, radius: "county" | "near" | "15" | "25" | "neighbors" = "near") {
  const record = zipIndex.zips[zip];
  if (!record) return null;
  return searchDirectory(
    profiles,
    { ...EMPTY_FILTERS, zip, radius, county: record.counties[0] },
    counties,
    categories,
    zipIndex,
  );
}

function assert(condition: unknown, message: string) {
  if (!condition) throw new Error(message);
}

const samples: Record<string, string[]> = {
  "63129": ["st-louis-county"],
  "63101": ["st-louis-city"],
  "65802": ["greene"],
  "65804": ["greene"],
  "64106": ["jackson"],
  "65401": ["phelps", "dent", "maries"],
  "65201": ["boone", "callaway"],
};
for (const [zip, countiesExpected] of Object.entries(samples)) {
  const record = zipIndex.zips[zip];
  assert(record, `${zip} missing from dataset`);
  assert(record.counties.join(",") === countiesExpected.join(","), `${zip} counties ${record.counties.join(",")} != ${countiesExpected.join(",")}`);
}
assert(!zipIndex.zips["10001"], "10001 should not be a Missouri ZIP");
assert(Object.keys(zipIndex.neighbors).length === 115, "neighbors should cover 115 places");

const near = search("63129", "near");
assert(near, "63129 search failed");
const top = near!.matches.slice(0, 12).map((profile) => {
  const distance = listingDistance(profile, "63129", zipIndex);
  return { id: profile.id, name: profile.programName, org: profile.organizationName, label: distance?.label ?? "", miles: distance?.miles ?? null };
});
const topIds = top.map((item) => item.id);
for (const id of ["prg-63129-slcl-cliff-cave", "prg-63129-qas-svdp", "prg-63129-sfa-svdp"]) {
  assert(topIds.includes(id), `${id} was not in the first 12 results for 63129`);
  const row = top.find((item) => item.id === id);
  assert(row?.label === "In 63129", `${id} label was ${row?.label}`);
}
const firstNon63129 = near!.matches.findIndex((profile) => listingDistance(profile, "63129", zipIndex)?.label !== "In 63129");
assert(firstNon63129 >= 3, `expected the three 63129 listings first, first other index ${firstNon63129}`);
const physicalAfter = near!.matches
  .slice(firstNon63129)
  .map((profile) => listingDistance(profile, "63129", zipIndex))
  .filter((item): item is NonNullable<typeof item> => Boolean(item));
for (let i = 1; i < physicalAfter.length; i++) {
  assert(physicalAfter[i].miles + 1e-9 >= physicalAfter[i - 1].miles, "physical listings are not sorted nearest first");
}
assert(physicalAfter.some((item) => item.zip === "63125" || item.zip === "63126"), "expected a nearby 63125 or 63126 listing after the 63129 listings");
assert(physicalAfter[0].miles <= 5, `nearest listing after 63129 was ${physicalAfter[0].miles} miles away`);

const countyOnly = search("63129", "county")!;
const expanded = search("63129", "neighbors")!;
assert(expanded.matches.length > countyOnly.matches.length, "surrounding counties should add listings");
const ids = expanded.matches.map((profile) => profile.id);
assert(new Set(ids).size === ids.length, "surrounding-county results contain duplicate ids");

const straddle = zipIndex.zips["65201"];
assert(straddle.counties.includes("boone") && straddle.counties.includes("callaway"), "65201 should show Boone and Callaway");
const rural = search("63501", "near");
assert(rural && rural.matches.length > 0, "rural ZIP 63501 returned no listings");
assert(zipIndex.zips["63501"].counties.includes("adair"), "63501 should be Adair County");

console.log(JSON.stringify({
  zipCount: Object.keys(zipIndex.zips).length,
  top63129: top,
  countyOnly: countyOnly.matches.length,
  near: near!.matches.length,
  neighbors: expanded.matches.length,
  rural63501: rural!.matches.length,
  straddle65201: straddle,
}, null, 2));
