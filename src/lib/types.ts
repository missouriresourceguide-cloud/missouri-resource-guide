export type VerificationStatus =
  | "verified"
  | "needs_review"
  | "temporarily_unavailable"
  | "closed";

export type CoverageScope = "local" | "regional" | "statewide" | "federal";

export type Availability =
  | "walk-in"
  | "appointment"
  | "both"
  | "phone-online"
  | "not-listed";

export type CostType = "free" | "not-listed";

export type County = {
  id: string;
  name: string;
  shortName: string;
  seat: string;
  kind: "county" | "independent-city";
  aliases: string[];
};

export type Subcategory = { id: string; name: string };

export type Category = {
  id: string;
  name: string;
  summary: string;
  subcategories: Subcategory[];
};

export type Classification = { category: string; subcategory: string };

export type Organization = {
  id: string;
  name: string;
  description: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  status: VerificationStatus;
  lastVerified: string;
};

export type ServiceLocation = {
  id: string;
  organizationId: string;
  name: string | null;
  address: string | null;
  countyId: string | null;
  hours: string | null;
  accessibility: string | null;
  transit: string | null;
  phone?: string | null;
};

export type Coverage = {
  scope: CoverageScope;
  counties: string[];
  label: string | null;
  virtual: boolean;
};

export type Program = {
  id: string;
  organizationId: string;
  name: string;
  description: string;
  primaryCategory: string;
  primarySubcategory: string;
  additionalClassifications: Classification[];
  locationIds: string[];
  coverage: Coverage;
  phone: string | null;
  email: string | null;
  website: string | null;
  hours: string | null;
  servicesProvided: string | null;
  populationsServed: string | null;
  ageRequirements: string | null;
  eligibility: string | null;
  incomeRequirements: string | null;
  cost: string | null;
  costType: CostType;
  requiredDocumentation: string | null;
  applicationProcedures: string | null;
  referralRequirements: string | null;
  availability: Availability;
  accessibility: string | null;
  languages: string | null;
  transportation: string | null;
  lastVerified: string;
  status: VerificationStatus;
  sourceUrl: string;
  keywords: string[];
  sameDayHelp: boolean;
  sameDayLabel: string | null;
  backboneSource?: string | null;
  coverageBasis?: string | null;
  providerKind?: string | null;
  mailingAddress?: string | null;
  partialCountyCoverage?: string | null;
  fieldSources?: Record<string, string> | null;
  hudPhaCode?: string | null;
  phoneConfirmedOnLivePage?: boolean | null;
  suppressedCounties?: string[];
  sourceKind?: "seed" | "county" | "backbone" | "statewide";
};

export type ScopeFilter = "all" | "local" | "statewide" | "federal";

export type ZipRadius = "county" | "near" | "15" | "25" | "neighbors";

export type DirectoryFilters = {
  q: string;
  county: string;
  zip: string;
  radius: ZipRadius;
  category: string;
  subcategory: string;
  scope: ScopeFilter;
  urgent: boolean;
  cost: "" | "free";
  availability: string;
  language: "" | "interpretation";
  access: "" | "listed";
  status: string;
};

export type AccessBadges = {
  free: boolean;
  walkIn: boolean;
  noReferral: boolean;
  virtualPhone: boolean;
  coverage: "Local" | "Regional" | "Statewide" | "Federal";
  verifiedLabel: string | null;
  sameDay: string | null;
  statusLabel: string;
};

export type ResourceProfile = {
  id: string;
  organizationName: string;
  programName: string;
  description: string;
  primaryCategoryId: string;
  primaryCategoryName: string;
  primarySubcategoryId: string;
  primarySubcategoryName: string;
  additional: { categoryId: string; categoryName: string; subcategoryId: string; subcategoryName: string }[];
  address: string | null;
  countyNames: string[];
  coverageText: string;
  coverageScope: CoverageScope;
  coverageCountyIds: string[];
  unlistedRegional: boolean;
  phone: string | null;
  email: string | null;
  website: string | null;
  hours: string | null;
  servicesProvided: string | null;
  populationsServed: string | null;
  ageRequirements: string | null;
  eligibility: string | null;
  incomeRequirements: string | null;
  cost: string | null;
  costType: CostType;
  requiredDocumentation: string | null;
  applicationProcedures: string | null;
  referralRequirements: string | null;
  availability: Availability;
  availabilityLabel: string;
  accessibility: string | null;
  languages: string | null;
  transportation: string | null;
  lastVerified: string;
  status: VerificationStatus;
  sourceUrl: string;
  keywords: string[];
  locations: ServiceLocation[];
  badges: AccessBadges;
  sensitive: boolean;
  suppressedCountyIds: string[];
  partialCoverageNote: string | null;
  dropBox: string | null;
  phoneLines: string | null;
  listedServices: string | null;
};
