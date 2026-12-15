import { availabilityLabel, blank, displayOrganizationName, formatVerifiedDate, referralNeeded, statusLabel } from "./format";
import { placeLabel, presentDescription, publicCoverageText, publicDetail } from "./public-copy";
import type {
  Category,
  County,
  Organization,
  Program,
  ResourceProfile,
  ServiceLocation,
} from "./types";

function categoryName(categories: Category[], id: string): string {
  return categories.find((category) => category.id === id)?.name ?? id;
}

function subcategoryName(categories: Category[], categoryId: string, subcategoryId: string): string {
  const category = categories.find((item) => item.id === categoryId);
  return category?.subcategories.find((item) => item.id === subcategoryId)?.name ?? subcategoryId;
}

export function buildProfile(
  program: Program,
  organization: Organization,
  locations: ServiceLocation[],
  counties: County[],
  categories: Category[],
): ResourceProfile {
  const countyName = (id: string | null) => {
    const county = counties.find((item) => item.id === id);
    return county ? placeLabel(county) : null;
  };
  const linked = program.locationIds
    .map((id) => locations.find((location) => location.id === id))
    .filter((location): location is ServiceLocation => Boolean(location));
  const physicalAddress = linked
    .map((location) => [location.name, location.address].filter(Boolean).join(": "))
    .filter(Boolean)
    .join(" · ");
  const mailing = blank(program.mailingAddress);
  const address = physicalAddress || (mailing ? `Mailing: ${mailing}` : "");
  const countyNames = [
    ...new Set(linked.map((location) => countyName(location.countyId)).filter((name): name is string => Boolean(name))),
  ];
  const served = program.coverage.counties
    .map((id) => countyName(id))
    .filter((name): name is string => Boolean(name));
  const scopeLabel =
    program.coverage.scope === "local"
      ? "Local"
      : program.coverage.scope === "regional"
        ? "Regional"
        : program.coverage.scope === "statewide"
          ? "Statewide"
          : "Federal";
  const coverageText = publicCoverageText(program.coverage.scope, served, program.coverage.label);
  const referral = referralNeeded(program.referralRequirements);
  const phone =
    blank(program.phone) ??
    blank(organization.phone) ??
    (linked.map((location) => blank(location.phone)).find(Boolean) ?? null);
  const email = blank(program.email) ?? blank(organization.email);
  const website = blank(program.website) ?? blank(organization.website);
  const hours = publicDetail(program.hours) ?? (linked.length === 1 ? publicDetail(linked[0].hours) : null);
  const presented = presentDescription(program.description);
  const storedServices = publicDetail(program.servicesProvided);
  const accessibility =
    blank(program.accessibility) ??
    (linked.map((location) => blank(location.accessibility)).find(Boolean) ?? null);
  const transportation =
    blank(program.transportation) ?? (linked.map((location) => blank(location.transit)).find(Boolean) ?? null);
  const classifications = [
    program.primarySubcategory,
    ...program.additionalClassifications.map((item) => item.subcategory),
  ];
  const sensitive = classifications.some((id) =>
    ["domestic-violence-services", "emergency-safety-services"].includes(id),
  );

  const organizationName = displayOrganizationName(organization.name);
  const programName = displayOrganizationName(program.name);

  return {
    id: program.id,
    organizationName,
    programName,
    description: presented.description ?? "",
    primaryCategoryId: program.primaryCategory,
    primaryCategoryName: categoryName(categories, program.primaryCategory),
    primarySubcategoryId: program.primarySubcategory,
    primarySubcategoryName: subcategoryName(categories, program.primaryCategory, program.primarySubcategory),
    additional: program.additionalClassifications.map((item) => ({
      categoryId: item.category,
      categoryName: categoryName(categories, item.category),
      subcategoryId: item.subcategory,
      subcategoryName: subcategoryName(categories, item.category, item.subcategory),
    })),
    address: address || null,
    countyNames,
    coverageText,
    coverageScope: program.coverage.scope,
    coverageCountyIds: program.coverage.counties,
    unlistedRegional: program.coverage.scope === "regional" && program.coverage.counties.length === 0,
    phone,
    email,
    website,
    hours,
    servicesProvided:
      storedServices && presented.services && storedServices !== presented.services
        ? `${storedServices}. ${presented.services}`
        : storedServices ?? presented.services,
    populationsServed: blank(program.populationsServed),
    ageRequirements: blank(program.ageRequirements),
    eligibility: blank(program.eligibility),
    incomeRequirements: blank(program.incomeRequirements),
    cost: blank(program.cost),
    costType: program.costType,
    requiredDocumentation: blank(program.requiredDocumentation),
    applicationProcedures: publicDetail(program.applicationProcedures),
    referralRequirements: blank(program.referralRequirements),
    availability: program.availability,
    availabilityLabel: availabilityLabel(program.availability),
    accessibility,
    languages: blank(program.languages),
    transportation,
    lastVerified: program.lastVerified,
    status: program.status,
    sourceUrl: program.sourceUrl,
    keywords: [...program.keywords, organization.name, program.name].filter(
      (value, index, all) => Boolean(value) && all.indexOf(value) === index,
    ),
    locations: linked,
    sensitive,
    suppressedCountyIds: program.suppressedCounties ?? [],
    partialCoverageNote: blank(program.partialCountyCoverage),
    dropBox: presented.dropBox,
    phoneLines: presented.phoneLines,
    listedServices: presented.services,
    badges: {
      free: program.costType === "free",
      walkIn: program.availability === "walk-in" || program.availability === "both",
      noReferral: referral === false,
      virtualPhone: program.availability === "phone-online" || program.coverage.virtual,
      coverage: scopeLabel,
      verifiedLabel:
        program.status === "verified" ? `Verified ${formatVerifiedDate(program.lastVerified)}` : null,
      sameDay: program.sameDayHelp ? program.sameDayLabel : null,
      statusLabel: statusLabel(program.status),
    },
  };
}

export function referralText(profile: ResourceProfile): string {
  const lines = [
    profile.organizationName,
    profile.programName,
    `${profile.primaryCategoryName} — ${profile.primarySubcategoryName}`,
    profile.additional.length
      ? `Also: ${profile.additional.map((item) => item.subcategoryName).join(", ")}`
      : null,
    `Coverage: ${profile.coverageText}`,
    profile.address ? `Address: ${profile.address}` : null,
    profile.countyNames.length ? `Located in: ${profile.countyNames.join(", ")}` : null,
    profile.phone ? `Phone: ${profile.phone}` : null,
    profile.email ? `Email: ${profile.email}` : null,
    profile.website ? `Website: ${profile.website}` : null,
    profile.hours ? `Hours: ${profile.hours}` : null,
    profile.description,
    profile.servicesProvided ? `Services: ${profile.servicesProvided}` : null,
    profile.partialCoverageNote,
    profile.dropBox ? `Drop box: ${profile.dropBox}` : null,
    profile.phoneLines ? `Phone lines: ${profile.phoneLines}` : null,
    profile.listedServices ? `Services: ${profile.listedServices}` : null,
    profile.eligibility ? `Eligibility: ${profile.eligibility}` : null,
    profile.cost ? `Cost: ${profile.cost}` : null,
    profile.referralRequirements ? `Referral: ${profile.referralRequirements}` : null,
    profile.applicationProcedures ? `How to apply: ${profile.applicationProcedures}` : null,
    `Availability: ${profile.availabilityLabel}`,
    profile.badges.verifiedLabel,
    `Source: ${profile.sourceUrl}`,
    "Missouri Resource Guide",
  ];
  return lines.filter(Boolean).join("\n");
}
