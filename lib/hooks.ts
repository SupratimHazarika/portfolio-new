'use client';
import { useSyncExternalStore } from 'react';

export function useMedia(query: string) {
  return useSyncExternalStore(
    (l) => {
      const m = matchMedia(query);
      m.addEventListener('change', l);
      return () => m.removeEventListener('change', l);
    },
    () => matchMedia(query).matches,
    () => false,
  );
}
export const useReducedMotion = () => useMedia('(prefers-reduced-motion: reduce)');

/** False during server render and hydration, true afterwards. */
export const useMounted = () => useSyncExternalStore(() => () => {}, () => true, () => false);
