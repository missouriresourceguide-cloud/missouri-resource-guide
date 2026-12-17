"use client";

import { useEffect, useState } from "react";
import { DIRECTORY_DATA_PATH, fromDirectoryProfile, type DirectoryProfile } from "./directory-data";
import type { ResourceProfile } from "./types";

let pending: Promise<ResourceProfile[]> | null = null;

function loadDirectory(): Promise<ResourceProfile[]> {
  if (!pending) {
    pending = fetch(DIRECTORY_DATA_PATH)
      .then((response) => {
        if (!response.ok) throw new Error(`Directory data failed: ${response.status}`);
        return response.json() as Promise<DirectoryProfile[]>;
      })
      .then((profiles) => profiles.map(fromDirectoryProfile))
      .catch((error) => {
        pending = null;
        throw error;
      });
  }
  return pending;
}

export function useDirectoryProfiles(): { profiles: ResourceProfile[] | null; failed: boolean } {
  const [profiles, setProfiles] = useState<ResourceProfile[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    loadDirectory()
      .then((loaded) => {
        if (active) setProfiles(loaded);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, []);
  return { profiles, failed };
}

/** Same rules as parseFilters, reading from the browser's query string. */
export function searchParamsToRecord(params: URLSearchParams): Record<string, string> {
  const record: Record<string, string> = {};
  params.forEach((value, key) => {
    if (!(key in record)) record[key] = value;
  });
  return record;
}
