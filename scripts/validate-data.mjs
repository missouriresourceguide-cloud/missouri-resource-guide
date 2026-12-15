import fs from "node:fs";
import path from "node:path";
import { loadPublishedDirectory } from "./county-pack.mjs";

const root = path.join(path.dirname(new URL(import.meta.url).pathname), "..", "data");
const read = (name) => JSON.parse(fs.readFileSync(path.join(root, name), "utf8"));
const taxonomy = read("taxonomy.json");
const counties = read("counties.json");
const published = loadPublishedDirectory(root);
const organizations = published.organizations;
const locations = published.locations;
const programs = published.programs;
const errors = [];
const fail = (message) => errors.push(message);

const classNames = new Set();
for (const category of taxonomy.categories) {
  for (const sub of category.subcategories) classNames.add(`${category.name}|||${sub.name}`);
}
const allowedScopes = new Set(["county", "regional", "statewide", "federal", "virtual"]);

function checkRawPrograms(file, records) {
  const seen = new Set();
  for (const program of records) {
    const label = `${path.basename(file)}:${program.id ?? program.program_name ?? "program"}`;
    if (!program.id) fail(`${label} missing id`);
    if (program.id && seen.has(program.id)) fail(`${label} duplicate id inside ${path.basename(file)}`);
    if (program.id) seen.add(program.id);
    const primary = `${program.primary_category}|||${program.primary_subcategory}`;
    if (!classNames.has(primary)) fail(`${label} unknown classification ${program.primary_category} / ${program.primary_subcategory}`);
    for (const extra of program.additional_classifications ?? []) {
      const key = `${extra.category}|||${extra.subcategory}`;
      if (!classNames.has(key)) fail(`${label} unknown additional classification ${extra.category} / ${extra.subcategory}`);
    }
    if (!program.source_url?.startsWith("https://")) fail(`${label} missing source_url`);
    const verified = program.last_verified ?? program.date_of_last_verification;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(verified ?? "")) fail(`${label} missing last_verified`);
    const scope = program.geographic_service_coverage?.scope_type;
    if (!allowedScopes.has(scope)) fail(`${label} unknown scope ${scope}`);
  }
}

const statewide = read("statewide_federal.json");
checkRawPrograms(path.join(root, "statewide_federal.json"), statewide.programs ?? []);
const manualNames = new Set();
for (const item of statewide.needs_manual_check ?? []) {
  manualNames.add(`${item.organization_name}|${item.program_name}`);
}
const backboneDir = path.join(root, "backbone");
const backboneNames = new Set(
  fs.readdirSync(backboneDir).filter((name) => name.endsWith(".json")).map((name) => name.replace(/\.json$/, "")),
);
for (const county of counties) {
  if (!backboneNames.has(county.id)) fail(`Missing backbone file for ${county.id}`);
}
const regionalIdentity = new Map();
for (const name of fs.readdirSync(backboneDir).filter((file) => file.endsWith(".json")).sort()) {
  const slug = name.replace(/\.json$/, "");
  if (slug === "needs_manual_check" || slug === "providers") continue;
  if (!counties.some((county) => county.id === slug)) fail(`Unexpected backbone file ${name}`);
  const pack = read(path.join("backbone", name));
  if (!Array.isArray(pack.programs) || pack.programs.length < 1) fail(`${name} has no programs`);
  checkRawPrograms(path.join(backboneDir, name), pack.programs);
  for (const program of pack.programs) {
    const scope = program.geographic_service_coverage?.scope_type;
    if (scope !== "regional" && program.provider_kind !== "regional_shared") continue;
    const identity = `${program.organization_name}|||${program.program_name}`;
    const previous = regionalIdentity.get(program.id);
    if (previous && previous !== identity) fail(`${program.id} conflicts between backbone files`);
    regionalIdentity.set(program.id, identity);
  }
}
const manualFile = read(path.join("backbone", "needs_manual_check.json"));
for (const item of manualFile.items ?? []) manualNames.add(`${item.organization_name}|${item.program_name}`);
const sourcePairs = new Set();
for (const program of statewide.programs ?? []) sourcePairs.add(`${program.organization_name}|${program.program_name}`);
for (const name of fs.readdirSync(backboneDir).filter((file) => counties.some((county) => `${county.id}.json` === file))) {
  for (const program of read(path.join("backbone", name)).programs ?? []) {
    sourcePairs.add(`${program.organization_name}|${program.program_name}`);
  }
}
for (const name of fs.readdirSync(path.join(root, "counties")).filter((file) => file.endsWith(".json"))) {
  for (const program of read(path.join("counties", name)).programs ?? []) {
    sourcePairs.add(`${program.organization_name}|${program.program_name}`);
  }
}

const expectedCounts = {
  "basic-need": 8,
  "family-community": 10,
  "health-wellbeing": 8,
  "special-populations": 3,
  "work-finance": 7,
  "youth-education": 4,
  "senior-resources": 4,
};
if (taxonomy.categories.length !== 7) fail("Expected 7 categories");
let subCount = 0;
const subIds = new Set();
const catIds = new Set();
for (const category of taxonomy.categories) {
  catIds.add(category.id);
  subCount += category.subcategories.length;
  if (category.subcategories.length !== expectedCounts[category.id]) {
    fail(`${category.id} has ${category.subcategories.length} subcategories`);
  }
  for (const sub of category.subcategories) {
    if (subIds.has(sub.id)) fail(`Duplicate subcategory ${sub.id}`);
    subIds.add(sub.id);
  }
}
if (subCount !== 44) fail(`Expected 44 subcategories, found ${subCount}`);

if (counties.length !== 115) fail(`Expected 115 jurisdictions, found ${counties.length}`);
const countyIds = new Set();
let independent = 0;
for (const county of counties) {
  if (countyIds.has(county.id)) fail(`Duplicate county ${county.id}`);
  countyIds.add(county.id);
  if (county.kind === "independent-city") independent += 1;
  if (Object.prototype.hasOwnProperty.call(county, "circuit")) fail(`Circuit field leaked into ${county.id}`);
}
if (independent !== 1 || !countyIds.has("st-louis-city")) fail("St. Louis City missing");
if (counties.filter((county) => county.kind === "county").length !== 114) fail("Expected 114 counties");

const orgIds = new Set(organizations.map((org) => org.id));
const scopes = new Set(["local", "regional", "statewide", "federal"]);
const statuses = new Set(["verified", "needs_review", "temporarily_unavailable", "closed"]);
for (const program of programs) {
  if (!orgIds.has(program.organizationId)) fail(`${program.id} missing organization`);
  if (!program.sourceUrl?.startsWith("https://")) fail(`${program.id} missing sourceUrl`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(program.lastVerified)) fail(`${program.id} bad lastVerified`);
  if (!statuses.has(program.status)) fail(`${program.id} bad status`);
  if (!scopes.has(program.coverage?.scope)) fail(`${program.id} bad coverage scope`);
  if (program.coverage.scope === "local" && program.coverage.counties.length !== 1) {
    fail(`${program.id} local coverage should name one county`);
  }
  for (const id of program.coverage.counties) {
    if (!countyIds.has(id)) fail(`${program.id} unknown county ${id}`);
  }
  if (!catIds.has(program.primaryCategory) || !subIds.has(program.primarySubcategory)) {
    fail(`${program.id} bad primary classification`);
  }
  const category = taxonomy.categories.find((item) => item.id === program.primaryCategory);
  if (!category.subcategories.some((sub) => sub.id === program.primarySubcategory)) {
    fail(`${program.id} subcategory is not in its category`);
  }
  for (const extra of program.additionalClassifications) {
    if (!catIds.has(extra.category) || !subIds.has(extra.subcategory)) fail(`${program.id} bad additional classification`);
  }
  if (typeof program.sameDayHelp !== "boolean") fail(`${program.id} missing sameDayHelp`);
  if (program.coverage && Object.prototype.hasOwnProperty.call(program.coverage, "circuit")) {
    fail(`${program.id} uses a circuit coverage field`);
  }
}
for (const location of locations) {
  if (!orgIds.has(location.organizationId)) fail(`${location.id} missing organization`);
  if (location.countyId && !countyIds.has(location.countyId)) fail(`${location.id} bad county`);
}
const raw = fs.readFileSync(path.join(root, "programs.json"), "utf8");
if (/"kind"\s*:/.test(raw)) fail("Old coverage kind field is still present");
const programIds = programs.map((program) => program.id);
if (new Set(programIds).size !== programIds.length) fail("Duplicate program ids in the combined directory");
const orgById = new Map(organizations.map((org) => [org.id, org]));
for (const program of programs) {
  const org = orgById.get(program.organizationId);
  const pair = `${org?.name}|${program.name}`;
  if (manualNames.has(pair) && !sourcePairs.has(pair)) fail(`${program.id} was published from needs_manual_check`);
}
for (const [countyId, count] of Object.entries(published.countyCounts)) {
  if (count < 1) fail(`${countyId} has no published programs`);
}
if (published.backboneFiles.length !== 115) fail(`Expected 115 backbone county files, found ${published.backboneFiles.length}`);

if (errors.length) {
  console.error(errors.slice(0, 40).join("\n"));
  if (errors.length > 40) console.error(`... ${errors.length - 40} more`);
  process.exit(1);
}
console.log(
  `Validated ${counties.length} places, ${programs.length} programs after dedupe (${published.files.length} hand-verified county files, ${published.backboneFiles.length} backbone files, ${published.sharedPrograms} statewide/federal).`,
);
console.log(
  `Per county: min ${published.minCounty.count} (${published.minCounty.id}), max ${published.maxCounty.count} (${published.maxCounty.id}). Backbone records hidden by hand-verified counties: ${published.hiddenBackboneRecords}.`,
);
