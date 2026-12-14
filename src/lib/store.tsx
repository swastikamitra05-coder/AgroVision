"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CartLine, FarmProfile, JournalEntry, Lang, Scan, User } from "@/lib/types";
import { seedJournal, seedProfile, seedScans } from "@/lib/data/seed";
import { translate, type DictKey } from "@/lib/i18n/dictionaries";

/**
 * Client-side persistence layer. Everything lives in localStorage so the demo works
 * without a backend. Swap these setters for API calls when a real backend exists.
 */
const KEY = "agrovision:v1";
const MAX_SCANS = 40;

interface PersistedState {
  lang: Lang;
  user: User | null;
  profile: FarmProfile;
  scans: Scan[];
  journal: JournalEntry[];
  cart: CartLine[];
}

function initialState(): PersistedState {
  return { lang: "en", user: null, profile: seedProfile(), scans: seedScans(), journal: seedJournal(), cart: [] };
}

interface Store extends PersistedState {
  hydrated: boolean;
  t: (key: DictKey) => string;
  setLang: (lang: Lang) => void;
  signIn: (user: User) => void;
  signOut: () => void;
  saveProfile: (profile: FarmProfile) => void;
  addScan: (scan: Scan) => void;
  addJournal: (entry: JournalEntry) => void;
  removeJournal: (id: string) => void;
  addToCart: (productId: string, qty?: number) => void;
  setCartQty: (productId: string, qty: number) => void;
  clearCart: () => void;
  resetDemo: () => void;
}

const Ctx = createContext<Store | null>(null);

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(initialState);
  const [hydrated, setHydrated] = useState(false);

  // Load once on the client.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration from localStorage
        setState((s) => ({ ...s, ...parsed }));
      }
    } catch {
      /* corrupted storage: fall back to seed */
    }
    setHydrated(true);
  }, []);

  // Persist on change (after hydration so we never overwrite stored data with seeds).
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // Quota exceeded — drop the oldest scan images and retry once.
      try {
        const trimmed = { ...state, scans: state.scans.slice(0, Math.floor(state.scans.length / 2)) };
        localStorage.setItem(KEY, JSON.stringify(trimmed));
      } catch {
        /* give up silently */
      }
    }
  }, [state, hydrated]);

  useEffect(() => {
    document.documentElement.lang = state.lang;
  }, [state.lang]);

  const t = useCallback((key: DictKey) => translate(state.lang, key), [state.lang]);

  const store = useMemo<Store>(
    () => ({
      ...state,
      hydrated,
      t,
      setLang: (lang) => setState((s) => ({ ...s, lang })),
      signIn: (user) => setState((s) => ({ ...s, user })),
      signOut: () => setState((s) => ({ ...s, user: null })),
      saveProfile: (profile) => setState((s) => ({ ...s, profile })),
      addScan: (scan) => setState((s) => ({ ...s, scans: [scan, ...s.scans].slice(0, MAX_SCANS) })),
      addJournal: (entry) =>
        setState((s) => ({
          ...s,
          journal: [entry, ...s.journal].sort((a, b) => b.date.localeCompare(a.date)),
        })),
      removeJournal: (id) => setState((s) => ({ ...s, journal: s.journal.filter((j) => j.id !== id) })),
      addToCart: (productId, qty = 1) =>
        setState((s) => {
          const existing = s.cart.find((l) => l.productId === productId);
          const cart = existing
            ? s.cart.map((l) => (l.productId === productId ? { ...l, qty: l.qty + qty } : l))
            : [...s.cart, { productId, qty }];
          return { ...s, cart };
        }),
      setCartQty: (productId, qty) =>
        setState((s) => ({
          ...s,
          cart: qty <= 0 ? s.cart.filter((l) => l.productId !== productId) : s.cart.map((l) => (l.productId === productId ? { ...l, qty } : l)),
        })),
      clearCart: () => setState((s) => ({ ...s, cart: [] })),
      resetDemo: () => setState((s) => ({ ...initialState(), lang: s.lang, user: s.user })),
    }),
    [state, hydrated, t],
  );

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used inside <AppStoreProvider>");
  return ctx;
}

/** Convenience hook for components that only need translations. */
export function useT() {
  const { t, lang } = useStore();
  return { t, lang };
}
