import fs from "node:fs";
import path from "node:path";

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function countyIdMap(dataRoot) {
  const counties = readJson(path.join(dataRoot, "counties.json"));
  const map = new Map();
  for (const county of counties) {
    map.set(county.shortName, county.id);
    map.set(county.name, county.id);
  }
  map.set("St. Louis City", "st-louis-city");
  map.set("St. Louis County", "st-louis-county");
  map.set("St. Louis", "st-louis-county");
  return map;
}

function classificationMap(dataRoot) {
  const taxonomy = readJson(path.join(dataRoot, "taxonomy.json"));
  const map = new Map();
  for (const category of taxonomy.categories) {
    for (const sub of category.subcategories) {
      map.set(`${category.name}|||${sub.name}`, { category: category.id, subcategory: sub.id });
    }
  }
  return map;
}

function availability(text) {
  if (!text) return "not-listed";
  const value = text.toLowerCase();
  const walk = value.includes("walk-in") || value.includes("walk-up");
  const appointment = value.includes("appointment");
  if (walk && appointment) return "both";
  if (walk) return "walk-in";
  if (appointment) return "appointment";
  if (value.includes("24/7") || value.includes("hotline") || value.includes("phone") || value.includes("online")) {
    return "phone-online";
  }
  return "not-listed";
}

function toCountyId(name, ids, file) {
  const id = ids.get(name);
  if (!id) throw new Error(`${file}: unknown county "${name}"`);
  return id;
}

function convertFile(file, dataRoot) {
  const pack = readJson(file);
  const ids = countyIdMap(dataRoot);
  const classes = classificationMap(dataRoot);
  const base = path.basename(file);
  const organizations = (pack.organizations ?? []).map((org) => ({
    id: org.id,
    name: org.organization_name,
    description: null,
    phone: org.telephone_number ?? null,
    email: org.email_address ?? null,
    website: org.official_website ?? null,
    status: "verified",
    lastVerified: pack.metadata?.generated_date ?? "2026-12-11",
  }));
  const locations = (pack.service_locations ?? []).map((loc) => ({
    id: loc.id,
    organizationId: loc.organization_id,
    name: loc.location_name ?? null,
    address: loc.physical_address ?? null,
    countyId: loc.county ? toCountyId(loc.county, ids, base) : null,
    hours: loc.hours_of_operation ?? null,
    accessibility: loc.accessibility_accommodations ?? null,
    transit: loc.transportation_considerations ?? null,
    phone: loc.telephone_number ?? loc.phone ?? null,
  }));
  const programs = (pack.programs ?? []).map((program) => {
    const primary = classes.get(`${program.primary_category}|||${program.primary_subcategory}`);
    if (!primary) throw new Error(`${base}: unknown classification ${program.primary_category} / ${program.primary_subcategory}`);
    const additional = (program.additional_classifications ?? []).map((item) => {
      const mapped = classes.get(`${item.category}|||${item.subcategory}`);
      if (!mapped) throw new Error(`${base}: unknown additional classification ${item.category} / ${item.subcategory}`);
      return mapped;
    });
    const coverage = program.geographic_service_coverage ?? {};
    const served = (coverage.counties_served ?? []).map((name) => toCountyId(name, ids, base));
    let scope = coverage.scope_type;
    const virtual = scope === "virtual";
    if (scope === "county") scope = served.length <= 1 ? "local" : "regional";
    if (scope === "virtual") scope = served.length === 0 ? "statewide" : served.length === 1 ? "local" : "regional";
    if (!["local", "regional", "statewide", "federal"].includes(scope)) {
      throw new Error(`${base}: unknown coverage ${coverage.scope_type}`);
    }
    const cost = program.cost_of_services ?? null;
    const urgent = Boolean(program.urgent_same_day);
    const availText = program.appointment_or_walk_in_availability ?? "";
    return {
      id: program.id,
      organizationId: program.organization_id,
      name: program.program_name,
      description: program.resource_description ?? "",
      primaryCategory: primary.category,
      primarySubcategory: primary.subcategory,
      additionalClassifications: additional,
      locationIds: program.location_ids ?? [],
      coverage: {
        scope,
        counties: served,
        label: coverage.description ?? null,
        virtual,
      },
      phone: program.telephone_number ?? null,
      email: program.email_address ?? null,
      website: program.official_website ?? null,
      hours: program.hours_of_operation ?? null,
      servicesProvided: program.services_provided ?? null,
      populationsServed: program.populations_served ?? null,
      ageRequirements: program.age_requirements ?? null,
      eligibility: program.eligibility_criteria ?? null,
      incomeRequirements: program.income_requirements ?? null,
      cost,
      costType: typeof cost === "string" && cost.toLowerCase().startsWith("free") ? "free" : "not-listed",
      requiredDocumentation: program.required_documentation ?? null,
      applicationProcedures: program.application_procedures ?? null,
      referralRequirements: program.referral_requirements ?? null,
      availability: availability(availText),
      accessibility: program.accessibility_accommodations ?? null,
      languages: program.languages_available ?? null,
      transportation: program.transportation_considerations ?? null,
      lastVerified: program.last_verified ?? program.date_of_last_verification,
      status: program.verification_status ?? "verified",
      sourceUrl: program.source_url,
      keywords: [],
      sameDayHelp: urgent,
      sameDayLabel: urgent && String(availText).includes("24/7") ? "24/7 hotline" : urgent ? "Same-day help" : null,
      backboneSource: program.backbone_source ?? null,
      coverageBasis: program.coverage_basis ?? null,
      providerKind: program.provider_kind ?? null,
      mailingAddress: program.mailing_address ?? null,
      partialCountyCoverage: partialNote(program.partial_county_coverage),
      fieldSources: program.field_sources ?? null,
      hudPhaCode: program.hud_pha_code ?? null,
      phoneConfirmedOnLivePage:
        typeof program.phone_confirmed_on_live_page === "boolean" ? program.phone_confirmed_on_live_page : null,
      suppressedCounties: [],
    };
  });
  return {
    countyName: pack.metadata?.county ?? base.replace(/\.json$/, ""),
    listingCount: programs.length,
    organizations,
    locations,
    programs,
  };
}

function prefer(current, incoming) {
  if (current == null || current === "") return incoming;
  return current;
}

function partialNote(value) {
  if (value == null || value === "") return null;
  if (typeof value === "string") return value.trim() || null;
  if (!Array.isArray(value)) return null;
  const notes = value
    .map((item) => {
      if (typeof item === "string") return item.trim();
      if (!item || typeof item !== "object") return "";
      if (item.note && item.county) return `${item.note} (${item.county})`;
      return item.note || "";
    })
    .map((item) => item.trim())
    .filter(Boolean);
  return notes.length ? [...new Set(notes)].join("; ") : null;
}

function normOrg(name) {
  return String(name || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/\([^)]*\)/g, " ")
    .replace(/\bsbdc\b/g, "small business development center")
    .replace(/\bfsd\b/g, "family support division")
    .replace(/\b(incorporated|corporation|company|inc|llc|corp|the)\b/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

const ORG_STOP = new Set(["and", "for", "the", "county", "missouri", "department", "office", "services", "service", "center"]);

function orgTokens(name) {
  return normOrg(name)
    .split(" ")
    .filter((word) => word.length > 2 && !ORG_STOP.has(word))
    .map((word) => (word.startsWith("prosecut") ? "prosecut" : word));
}

function namesMatch(left, right) {
  const a = normOrg(left);
  const b = normOrg(right);
  if (!a || !b) return false;
  if (a === b) return true;
  const [shorter, longer] = a.length <= b.length ? [a, b] : [b, a];
  if (shorter.length >= 12 && longer.includes(shorter)) return true;
  const leftTokens = orgTokens(left);
  const rightTokens = orgTokens(right);
  const [shortTokens, longTokens] = leftTokens.length <= rightTokens.length ? [leftTokens, rightTokens] : [rightTokens, leftTokens];
  if (shortTokens.length < 3) return false;
  const longSet = new Set(longTokens);
  if (shortTokens.every((token) => longSet.has(token))) return true;
  const overlap = shortTokens.filter((token) => longSet.has(token)).length;
  return overlap >= 3 && overlap / shortTokens.length >= 0.75;
}

function websiteHost(url) {
  if (!url || typeof url !== "string") return "";
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
}

const GENERIC_HOSTS = new Set([
  "mo.gov",
  "dss.mo.gov",
  "mydss.mo.gov",
  "dese.mo.gov",
  "dhss.mo.gov",
  "dmh.mo.gov",
  "dps.mo.gov",
  "dor.mo.gov",
  "sos.mo.gov",
  "labor.mo.gov",
  "ded.mo.gov",
  "health.mo.gov",
  "va.gov",
  "usda.gov",
  "extension.missouri.edu",
  "como.gov",
  "boonemo.gov",
]);

function countySlug(name) {
  return String(name || "county")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function loadCountyFolder(dataRoot) {
  const dir = path.join(dataRoot, "counties");
  const empty = { files: [], listingCount: 0, countyNames: [], organizations: [], locations: [], programs: [] };
  if (!fs.existsSync(dir)) return empty;
  const files = fs.readdirSync(dir).filter((name) => name.endsWith(".json")).sort();
  const organizations = new Map();
  const locations = new Map();
  const programs = new Map();
  const countyNames = [];
  let listingCount = 0;
  for (const name of files) {
    const pack = convertFile(path.join(dir, name), dataRoot);
    countyNames.push(pack.countyName);
    listingCount += pack.listingCount;
    const slug = countySlug(pack.countyName);
    const retargetOrg = (oldId, newId) => {
      for (const location of pack.locations) {
        if (location.organizationId === oldId) location.organizationId = newId;
      }
      for (const program of pack.programs) {
        if (program.organizationId === oldId) program.organizationId = newId;
      }
    };
    const retargetLocation = (oldId, newId) => {
      for (const program of pack.programs) {
        program.locationIds = program.locationIds.map((id) => (id === oldId ? newId : id));
      }
    };
    for (const org of pack.organizations) {
      const existing = organizations.get(org.id);
      if (existing && existing.name !== org.name) {
        const nextId = `${org.id}--${slug}`;
        retargetOrg(org.id, nextId);
        org.id = nextId;
        organizations.set(nextId, org);
      } else if (!existing) {
        organizations.set(org.id, org);
      } else {
        existing.phone = prefer(existing.phone, org.phone);
        existing.email = prefer(existing.email, org.email);
        existing.website = prefer(existing.website, org.website);
        existing.description = prefer(existing.description, org.description);
      }
    }
    for (const location of pack.locations) {
      const existing = locations.get(location.id);
      const same = existing && existing.organizationId === location.organizationId && existing.address === location.address;
      if (existing && !same) {
        const nextId = `${location.id}--${slug}`;
        retargetLocation(location.id, nextId);
        location.id = nextId;
        locations.set(nextId, location);
      } else if (!existing) {
        locations.set(location.id, location);
      }
    }
    for (const program of pack.programs) {
      const existing = programs.get(program.id);
      const existingOrg = existing ? organizations.get(existing.organizationId) : null;
      const incomingOrg = organizations.get(program.organizationId);
      const sameName = (candidate) =>
        candidate &&
        candidate.name === program.name &&
        normOrg(organizations.get(candidate.organizationId)?.name) === normOrg(incomingOrg?.name);
      const same = sameName(existing);
      const twin =
        existing && !same
          ? [...programs.values()].find(
              (candidate) =>
                candidate.id.startsWith(`${program.id}--`) && sameName(candidate),
            )
          : null;
      if (twin) {
        mergeProgramFields(twin, program);
        continue;
      }
      if (existing && !same) {
        program.id = `${program.id}--${slug}`;
        programs.set(program.id, program);
        continue;
      }
      if (!existing) {
        programs.set(program.id, program);
        continue;
      }
      mergeProgramFields(existing, program);
    }
  }
  return {
    files,
    listingCount,
    countyNames,
    organizations: [...organizations.values()],
    locations: [...locations.values()],
    programs: [...programs.values()],
  };
}

function placeOrg(organizations, org) {
  const existing = organizations.get(org.id);
  if (!existing) {
    organizations.set(org.id, org);
    return org.id;
  }
  if (normOrg(existing.name) !== normOrg(org.name)) return null;
  existing.phone = prefer(existing.phone, org.phone);
  existing.email = prefer(existing.email, org.email);
  existing.website = prefer(existing.website, org.website);
  existing.description = prefer(existing.description, org.description);
  return org.id;
}

function placeLocation(locations, location) {
  const existing = locations.get(location.id);
  if (!existing) {
    locations.set(location.id, location);
    return location.id;
  }
  const same = existing.organizationId === location.organizationId && existing.address === location.address;
  if (!same) return null;
  existing.phone = prefer(existing.phone, location.phone);
  existing.hours = prefer(existing.hours, location.hours);
  existing.accessibility = prefer(existing.accessibility, location.accessibility);
  existing.transit = prefer(existing.transit, location.transit);
  existing.name = prefer(existing.name, location.name);
  return location.id;
}

function retargetPack(pack, orgRemap, locationRemap) {
  for (const location of pack.locations) {
    if (orgRemap.has(location.organizationId)) location.organizationId = orgRemap.get(location.organizationId);
    if (locationRemap.has(location.id)) location.id = locationRemap.get(location.id);
  }
  for (const program of pack.programs) {
    if (orgRemap.has(program.organizationId)) program.organizationId = orgRemap.get(program.organizationId);
    program.locationIds = program.locationIds.map((id) => locationRemap.get(id) ?? id);
  }
}

function mergeProgramFields(existing, program) {
  const merged = new Set([...existing.coverage.counties, ...program.coverage.counties]);
  existing.coverage.counties = [...merged];
  if (existing.coverage.counties.length > 1 && existing.coverage.scope === "local") existing.coverage.scope = "regional";
  existing.phone = prefer(existing.phone, program.phone);
  existing.email = prefer(existing.email, program.email);
  existing.website = prefer(existing.website, program.website);
  existing.hours = prefer(existing.hours, program.hours);
  existing.eligibility = prefer(existing.eligibility, program.eligibility);
  existing.cost = prefer(existing.cost, program.cost);
  existing.mailingAddress = prefer(existing.mailingAddress, program.mailingAddress);
  existing.requiredDocumentation = prefer(existing.requiredDocumentation, program.requiredDocumentation);
  existing.backboneSource = prefer(existing.backboneSource, program.backboneSource);
  existing.coverageBasis = prefer(existing.coverageBasis, program.coverageBasis);
  existing.providerKind = prefer(existing.providerKind, program.providerKind);
  existing.hudPhaCode = prefer(existing.hudPhaCode, program.hudPhaCode);
  if (existing.phoneConfirmedOnLivePage == null) existing.phoneConfirmedOnLivePage = program.phoneConfirmedOnLivePage;
  if (!existing.fieldSources && program.fieldSources) existing.fieldSources = program.fieldSources;
  const notes = [existing.partialCountyCoverage, program.partialCountyCoverage].flatMap((note) =>
    note ? note.split("; ") : [],
  );
  existing.partialCountyCoverage = notes.length ? [...new Set(notes)].join("; ") : null;
  const seen = new Set(existing.locationIds);
  for (const id of program.locationIds) {
    if (!seen.has(id)) existing.locationIds.push(id);
  }
}

function handVerifiedIndex(dataRoot) {
  const dir = path.join(dataRoot, "counties");
  const index = new Map();
  if (!fs.existsSync(dir)) return index;
  for (const name of fs.readdirSync(dir).filter((file) => file.endsWith(".json")).sort()) {
    const slug = name.replace(/\.json$/, "");
    const pack = convertFile(path.join(dir, name), dataRoot);
    const orgs = new Map(pack.organizations.map((org) => [org.id, org]));
    for (const program of pack.programs) {
      const org = orgs.get(program.organizationId);
      const entry = {
        name: org?.name || "",
        host: websiteHost(org?.website || program.website),
        subs: new Set([
          program.primarySubcategory,
          ...program.additionalClassifications.map((item) => item.subcategory),
        ]),
      };
      const covered = program.coverage.counties.length ? program.coverage.counties : [slug];
      for (const countyId of covered) {
        if (!index.has(countyId)) index.set(countyId, []);
        index.get(countyId).push(entry);
      }
    }
  }
  return index;
}

function suppressBackbone(programs, organizations, index) {
  let hidden = 0;
  for (const program of programs.values()) {
    if (program.sourceKind !== "backbone") continue;
    const org = organizations.get(program.organizationId);
    const orgName = org?.name || "";
    const host = websiteHost(org?.website || program.website);
    const suppressed = [];
    for (const countyId of program.coverage.counties) {
      const entries = index.get(countyId);
      if (!entries) continue;
      const hostOwners = new Set(
        entries.filter((entry) => entry.host && entry.host === host).map((entry) => normOrg(entry.name)),
      );
      const hostOk = Boolean(host) && !GENERIC_HOSTS.has(host) && hostOwners.size === 1;
      const hit = entries.some((entry) => {
        if (!entry.subs.has(program.primarySubcategory)) return false;
        if (namesMatch(entry.name, orgName)) return true;
        return hostOk && entry.host === host;
      });
      if (hit) suppressed.push(countyId);
    }
    program.suppressedCounties = suppressed;
    hidden += suppressed.length;
  }
  return hidden;
}

function countByCounty(programs, countyIds) {
  const counts = new Map();
  for (const id of countyIds) counts.set(id, 0);
  for (const program of programs.values()) {
    const suppressed = new Set(program.suppressedCounties ?? []);
    if (program.coverage.scope === "statewide" || program.coverage.scope === "federal") {
      for (const id of countyIds) counts.set(id, counts.get(id) + 1);
      continue;
    }
    for (const id of program.coverage.counties) {
      if (!counts.has(id) || suppressed.has(id)) continue;
      counts.set(id, counts.get(id) + 1);
    }
  }
  return counts;
}

export function loadPublishedDirectory(dataRoot) {
  const organizations = new Map();
  const locations = new Map();
  const programs = new Map();
  const seedPrograms = readJson(path.join(dataRoot, "programs.json")).filter(
    (program) => program.coverage?.scope === "local" || program.coverage?.scope === "regional",
  );
  const seedOrgIds = new Set(seedPrograms.map((program) => program.organizationId));
  const seedLocationIds = new Set(seedPrograms.flatMap((program) => program.locationIds ?? []));
  for (const org of readJson(path.join(dataRoot, "organizations.json"))) {
    if (seedOrgIds.has(org.id)) organizations.set(org.id, org);
  }
  for (const location of readJson(path.join(dataRoot, "locations.json"))) {
    if (seedLocationIds.has(location.id) || seedOrgIds.has(location.organizationId)) locations.set(location.id, location);
  }
  for (const program of seedPrograms) {
    program.sourceKind = "seed";
    program.suppressedCounties = [];
    programs.set(program.id, program);
  }

  const hand = loadCountyFolder(dataRoot);
  for (const org of hand.organizations) {
    if (!organizations.has(org.id)) organizations.set(org.id, org);
  }
  for (const location of hand.locations) {
    if (!locations.has(location.id)) locations.set(location.id, location);
  }
  for (const program of hand.programs) {
    program.sourceKind = "county";
    program.suppressedCounties = program.suppressedCounties ?? [];
    if (!programs.has(program.id)) programs.set(program.id, program);
  }

  const countyIds = readJson(path.join(dataRoot, "counties.json")).map((county) => county.id);
  const countyIdSet = new Set(countyIds);
  const backboneDir = path.join(dataRoot, "backbone");
  const backboneFiles = fs.existsSync(backboneDir)
    ? fs.readdirSync(backboneDir).filter((name) => name.endsWith(".json") && countyIdSet.has(name.replace(/\.json$/, ""))).sort()
    : [];
  for (const name of backboneFiles) {
    const slug = name.replace(/\.json$/, "");
    const pack = convertFile(path.join(backboneDir, name), dataRoot);
    const orgRemap = new Map();
    for (const org of pack.organizations) {
      const previous = org.id;
      const placed = placeOrg(organizations, org);
      if (placed == null) {
        const nextId = `${previous}--${slug}`;
        org.id = nextId;
        organizations.set(nextId, org);
        orgRemap.set(previous, nextId);
      }
    }
    const locationRemap = new Map();
    retargetPack(pack, orgRemap, locationRemap);
    for (const location of pack.locations) {
      const previous = location.id;
      const placed = placeLocation(locations, location);
      if (placed == null) {
        const nextId = `${previous}--${slug}`;
        location.id = nextId;
        locations.set(nextId, location);
        locationRemap.set(previous, nextId);
      }
    }
    if (locationRemap.size) retargetPack(pack, new Map(), locationRemap);
    for (const program of pack.programs) {
      program.sourceKind = "backbone";
      const existing = programs.get(program.id);
      if (!existing) {
        programs.set(program.id, program);
        continue;
      }
      const sameIdentity = existing.name === program.name;
      const sharedRegional =
        existing.sourceKind === "backbone" &&
        (program.providerKind === "regional_shared" ||
          program.coverage.scope === "regional" ||
          existing.coverage.scope === "regional");
      if (sharedRegional && sameIdentity) {
        mergeProgramFields(existing, program);
        continue;
      }
      if (existing.sourceKind === "backbone" && program.coverage.scope !== "local" && sameIdentity) {
        mergeProgramFields(existing, program);
        continue;
      }
      program.id = `${program.id}--${slug}`;
      programs.set(program.id, program);
    }
  }

  const statewideFile = path.join(dataRoot, "statewide_federal.json");
  if (fs.existsSync(statewideFile)) {
    const statewide = convertFile(statewideFile, dataRoot);
    for (const org of statewide.organizations) {
      if (placeOrg(organizations, org) == null) organizations.set(org.id, org);
    }
    for (const location of statewide.locations) {
      if (placeLocation(locations, location) == null) locations.set(location.id, location);
    }
    for (const program of statewide.programs) {
      program.sourceKind = "statewide";
      program.suppressedCounties = [];
      programs.set(program.id, program);
    }
  }

  const hiddenBackboneRecords = suppressBackbone(programs, organizations, handVerifiedIndex(dataRoot));
  const countyCounts = countByCounty(programs, countyIds);
  let minCounty = null;
  let maxCounty = null;
  for (const [id, count] of countyCounts) {
    if (!minCounty || count < minCounty.count) minCounty = { id, count };
    if (!maxCounty || count > maxCounty.count) maxCounty = { id, count };
  }
  const published = [...programs.values()];
  return {
    organizations: [...organizations.values()],
    locations: [...locations.values()],
    programs: published,
    countyNames: hand.countyNames,
    listingCount: hand.listingCount,
    files: hand.files,
    backboneFiles,
    hiddenBackboneRecords,
    publishedPrograms: published.length,
    sharedPrograms: published.filter((program) => program.coverage.scope === "statewide" || program.coverage.scope === "federal").length,
    countyCounts: Object.fromEntries(countyCounts),
    minCounty,
    maxCounty,
  };
}
