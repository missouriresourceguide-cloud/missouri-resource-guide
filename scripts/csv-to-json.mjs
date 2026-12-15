import fs from "node:fs";
import path from "node:path";

const input = process.argv[2];
if (!input) {
  console.error("Usage: node scripts/csv-to-json.mjs <file.csv> [output.json]");
  process.exit(1);
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1];
    if (quoted && char === '"' && next === '"') {
      cell += '"';
      i += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      row.push(cell);
      cell = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && next === "\n") i += 1;
      row.push(cell);
      if (row.some((value) => value.trim())) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }
  if (cell.length || row.length) {
    row.push(cell);
    if (row.some((value) => value.trim())) rows.push(row);
  }
  return rows;
}

const dataRoot = path.join(path.dirname(new URL(import.meta.url).pathname), "..", "data");
const taxonomy = JSON.parse(fs.readFileSync(path.join(dataRoot, "taxonomy.json"), "utf8"));
const counties = new Set(JSON.parse(fs.readFileSync(path.join(dataRoot, "counties.json"), "utf8")).map((county) => county.id));
const subIds = new Set(taxonomy.categories.flatMap((category) => category.subcategories.map((sub) => sub.id)));
const catIds = new Set(taxonomy.categories.map((category) => category.id));

function empty(value) {
  const trimmed = (value ?? "").trim();
  return trimmed ? trimmed : null;
}
function slug(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

const table = parseCsv(fs.readFileSync(input, "utf8").replace(/^\uFEFF/, ""));
const [header, ...records] = table;
const keys = header.map((key) => key.trim());
const organizations = [];
const locations = [];
const programs = [];
const errors = [];

records.forEach((record, index) => {
  const row = Object.fromEntries(keys.map((key, cell) => [key, record[cell] ?? ""]));
  const line = index + 2;
  const organizationName = empty(row.organization_name);
  const programName = empty(row.program_name);
  const description = empty(row.description);
  const sourceUrl = empty(row.source_url);
  const lastVerified = empty(row.last_verified);
  const status = empty(row.verification_status) ?? "needs_review";
  const scope = empty(row.coverage_scope);
  if (!organizationName || !programName || !description || !sourceUrl || !lastVerified || !scope) {
    errors.push(`Line ${line}: organization_name, program_name, description, source_url, last_verified, and coverage_scope are required.`);
    return;
  }
  if (!sourceUrl.startsWith("https://") || !["local", "regional", "statewide", "federal"].includes(scope)) {
    errors.push(`Line ${line}: source_url must be https and coverage_scope must be local, regional, statewide, or federal.`);
    return;
  }
  if (!catIds.has(row.primary_category) || !subIds.has(row.primary_subcategory)) {
    errors.push(`Line ${line}: unknown category or subcategory.`);
    return;
  }
  const coverageCounties = (row.coverage_counties ?? "").split("|").map((item) => item.trim()).filter(Boolean);
  if (coverageCounties.some((id) => !counties.has(id))) {
    errors.push(`Line ${line}: coverage_counties has an unknown county slug.`);
    return;
  }
  if (scope === "local" && coverageCounties.length !== 1) {
    errors.push(`Line ${line}: local coverage needs exactly one county slug.`);
    return;
  }
  const organizationId = empty(row.organization_id) ?? slug(organizationName);
  const programId = empty(row.program_id) ?? slug(`${organizationName}-${programName}`);
  const locationCounty = empty(row.location_county);
  if (locationCounty && !counties.has(locationCounty)) {
    errors.push(`Line ${line}: unknown location_county.`);
    return;
  }
  if (!organizations.some((item) => item.id === organizationId)) {
    organizations.push({
      id: organizationId,
      name: organizationName,
      description: empty(row.organization_description),
      phone: empty(row.organization_phone),
      email: empty(row.organization_email),
      website: empty(row.organization_website),
      status,
      lastVerified,
    });
  }
  let locationIds = [];
  if (empty(row.address) || locationCounty) {
    const locationId = empty(row.location_id) ?? `${programId}-location`;
    locations.push({
      id: locationId,
      organizationId,
      name: empty(row.location_name),
      address: empty(row.address),
      countyId: locationCounty,
      hours: empty(row.location_hours),
      accessibility: empty(row.location_accessibility),
      transit: empty(row.location_transit),
    });
    locationIds = [locationId];
  }
  const additional = (row.additional_classifications ?? "")
    .split("|")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => {
      const [category, subcategory] = item.split(":");
      return { category, subcategory };
    });
  if (additional.some((item) => !catIds.has(item.category) || !subIds.has(item.subcategory))) {
    errors.push(`Line ${line}: additional_classifications must look like category:subcategory.`);
    return;
  }
  programs.push({
    id: programId,
    organizationId,
    name: programName,
    description,
    primaryCategory: row.primary_category.trim(),
    primarySubcategory: row.primary_subcategory.trim(),
    additionalClassifications: additional,
    locationIds,
    coverage: { scope, counties: coverageCounties, label: empty(row.coverage_label), virtual: row.virtual === "true" },
    phone: empty(row.phone),
    email: empty(row.email),
    website: empty(row.website),
    hours: empty(row.hours),
    servicesProvided: empty(row.services_provided),
    populationsServed: empty(row.populations_served),
    ageRequirements: empty(row.age_requirements),
    eligibility: empty(row.eligibility),
    incomeRequirements: empty(row.income_requirements),
    cost: empty(row.cost),
    costType: row.cost_type === "free" ? "free" : "not-listed",
    requiredDocumentation: empty(row.required_documentation),
    applicationProcedures: empty(row.application_procedures),
    referralRequirements: empty(row.referral_requirements),
    availability: empty(row.availability) ?? "not-listed",
    accessibility: empty(row.accessibility),
    languages: empty(row.languages),
    transportation: empty(row.transportation),
    lastVerified,
    status,
    sourceUrl,
    keywords: (row.keywords ?? "").split("|").map((item) => item.trim()).filter(Boolean),
    sameDayHelp: row.same_day_help === "true",
    sameDayLabel: empty(row.same_day_label),
  });
});

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

const output = process.argv[3] ?? path.join(dataRoot, "imports", `${path.basename(input, path.extname(input))}.json`);
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, JSON.stringify({ organizations, locations, programs }, null, 2) + "\n");
console.log(`Wrote ${programs.length} programs to ${output}`);
