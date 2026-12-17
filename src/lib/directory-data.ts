import type { ResourceProfile } from "./types";

/**
 * Public JSON copy of the published directory, used by the browser on /resources and /referral
 * so those pages can be static while still filtering and searching.
 * "locations" is left out because only the server-rendered profile and county pages use it.
 */
export const DIRECTORY_DATA_PATH = "/directory-data.json";

export type DirectoryProfile = Omit<ResourceProfile, "locations">;

export function toDirectoryProfile(profile: ResourceProfile): DirectoryProfile {
  const { locations: _locations, ...rest } = profile;
  void _locations;
  return rest;
}

/** Puts back the omitted field so shared helpers typed for ResourceProfile can be reused unchanged. */
export function fromDirectoryProfile(profile: DirectoryProfile): ResourceProfile {
  return { ...profile, locations: [] };
}
