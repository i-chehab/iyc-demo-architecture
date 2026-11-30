"use client";

import { useSyncExternalStore } from "react";

function mediaStore(query: string) {
  return {
    subscribe(cb: () => void) {
      const m = window.matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    get: () => window.matchMedia(query).matches,
  };
}

const stores = new Map<string, ReturnType<typeof mediaStore>>();

export function useMedia(query: string, serverValue = false) {
  let s = stores.get(query);
  if (!s) {
    s = mediaStore(query);
    stores.set(query, s);
  }
  return useSyncExternalStore(s.subscribe, s.get, () => serverValue);
}

export const useReducedMotion = () => useMedia("(prefers-reduced-motion: reduce)");
export const useCoarsePointer = () => useMedia("(pointer: coarse)");
export const useCompact = () => useMedia("(max-width: 860px)");
