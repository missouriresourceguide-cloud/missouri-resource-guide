"use client";

import { useEffect, useState } from "react";
import { DIRECTORY_DATA_PATH, fromDirectoryProfile, type DirectoryProfile } from "./directory-data";
import type { ResourceProfile } from "./types";
import type { ZipIndex } from "./zip-search";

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

let zipPending: Promise<ZipIndex> | null = null;

export function useZipIndex(enabled: boolean): { index: ZipIndex | null; failed: boolean } {
  const [index, setIndex] = useState<ZipIndex | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    if (!zipPending) {
      zipPending = fetch("/missouri-zips.json")
        .then((response) => {
          if (!response.ok) throw new Error(`ZIP data failed: ${response.status}`);
          return response.json() as Promise<ZipIndex>;
        })
        .catch((error) => {
          zipPending = null;
          throw error;
        });
    }
    zipPending
      .then((loaded) => {
        if (active) setIndex(loaded);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [enabled]);
  return { index, failed };
}

/** Same rules as parseFilters, reading from the browser's query string. */
export function searchParamsToRecord(params: URLSearchParams): Record<string, string> {
  const record: Record<string, string> = {};
  params.forEach((value, key) => {
    if (!(key in record)) record[key] = value;
  });
  return record;
}
