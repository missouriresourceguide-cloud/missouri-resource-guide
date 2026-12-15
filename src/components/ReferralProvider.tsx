"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

const KEY = "mrg-referral-list";

type ReferralContextValue = {
  ids: string[];
  ready: boolean;
  has: (id: string) => boolean;
  toggle: (id: string) => void;
  remove: (id: string) => void;
  clear: () => void;
};

const ReferralContext = createContext<ReferralContextValue | null>(null);

export function ReferralProvider({ children }: { children: React.ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as unknown;
        if (Array.isArray(parsed)) {
          setIds(parsed.filter((item): item is string => typeof item === "string"));
        }
      }
    } catch {
      setIds([]);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(KEY, JSON.stringify(ids));
  }, [ids, ready]);

  const value = useMemo<ReferralContextValue>(
    () => ({
      ids,
      ready,
      has: (id) => ids.includes(id),
      toggle: (id) => setIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id])),
      remove: (id) => setIds((current) => current.filter((item) => item !== id)),
      clear: () => setIds([]),
    }),
    [ids, ready],
  );

  return <ReferralContext.Provider value={value}>{children}</ReferralContext.Provider>;
}

export function useReferral() {
  const value = useContext(ReferralContext);
  if (!value) throw new Error("Referral list is unavailable");
  return value;
}
