'use client';
import { useSyncExternalStore } from 'react';
import { STORAGE_KEY as KEY } from './boot';
import { defaultPalette, generatePalette, paletteVars, type Palette } from './palette';

export type Theme = 'light' | 'dark';
export type RendererPref = 'auto' | 'canvas' | 'still';

export interface AppState {
  theme: Theme;
  palette: Palette;
  locks: boolean[];
  renderer: RendererPref;
  /** XP event id -> points. Each id only counts once. */
  events: Record<string, number>;
}

const initial: AppState = {
  theme: 'light', palette: defaultPalette, locks: [false, false, false, false, false], renderer: 'auto', events: {},
};

let state = initial;
let loaded = false;
const listeners = new Set<() => void>();

const isHex = (v: unknown) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);

function load() {
  loaded = true;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<AppState> | null;
    const system: Theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    state = {
      theme: saved?.theme === 'dark' || saved?.theme === 'light' ? saved.theme : system,
      palette: Array.isArray(saved?.palette) && saved.palette.length === 5 && saved.palette.every(isHex) ? saved.palette : initial.palette,
      locks: Array.isArray(saved?.locks) && saved.locks.length === 5 ? saved.locks : initial.locks,
      renderer: saved?.renderer === 'canvas' || saved?.renderer === 'still' ? saved.renderer : 'auto',
      events: saved?.events && typeof saved.events === 'object' ? saved.events : {},
    };
  } catch {
    state = initial; // storage blocked or corrupt: defaults still work
  }
}

function snapshot() {
  if (!loaded) load();
  return state;
}

function set(patch: Partial<AppState>) {
  state = { ...snapshot(), ...patch };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ }
  if (patch.theme || patch.palette) applyToDocument(state);
  listeners.forEach((l) => l());
}

function applyToDocument(s: AppState) {
  const root = document.documentElement;
  root.dataset.theme = s.theme;
  for (const [k, v] of Object.entries(paletteVars(s.palette))) root.style.setProperty(k, v);
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => void listeners.delete(l);
}

export const useApp = () => useSyncExternalStore(subscribe, snapshot, () => initial);
export const getApp = snapshot;

// ---- XP ------------------------------------------------------------------

export const xpLevels = [
  { at: 0, name: 'Visitor' },
  { at: 60, name: 'Explorer' },
  { at: 150, name: 'Tinkerer' },
  { at: 280, name: 'Collaborator' },
];
export const XP_MAX = 420;

export interface Badge { id: string; label: string; hint: string; test: (e: Record<string, number>) => boolean }
const count = (e: Record<string, number>, prefix: string) => Object.keys(e).filter((k) => k.startsWith(prefix)).length;
export const badges: Badge[] = [
  { id: 'time', label: 'Time traveller', hint: 'Visit every era on the timeline', test: (e) => count(e, 'era:') >= 4 },
  { id: 'case', label: 'Case closed', hint: 'Open three case studies', test: (e) => count(e, 'case:') >= 3 },
  { id: 'lab', label: 'Lab rat', hint: 'Try four AI lab demos', test: (e) => count(e, 'lab:') >= 4 },
  { id: 'colour', label: 'Colourist', hint: 'Shuffle the palette', test: (e) => 'shuffle' in e },
  { id: 'ask', label: 'Curious', hint: 'Ask the AI a question', test: (e) => 'ask' in e },
  { id: 'heap', label: 'Heapster', hint: 'Use the min-heap', test: (e) => 'heap' in e },
];

export function xpSummary(events: Record<string, number>) {
  const xp = Math.min(XP_MAX, Object.values(events).reduce((a, b) => a + b, 0));
  let level = 1;
  xpLevels.forEach((l, i) => { if (xp >= l.at) level = i + 1; });
  const next = xpLevels[level];
  return { xp, level, name: xpLevels[level - 1].name, next };
}

export interface XpGain { points: number; label: string; key: number; levelUp?: string; badge?: string }
let gain: XpGain | null = null;
const gainListeners = new Set<() => void>();
export const useXpGain = () =>
  useSyncExternalStore((l) => { gainListeners.add(l); return () => void gainListeners.delete(l); }, () => gain, () => null);

/** Award XP once per id. Purely cosmetic: nothing on the site depends on it. */
export function award(id: string, points: number, label: string) {
  const before = snapshot().events;
  if (id in before) return;
  const after = { ...before, [id]: points };
  const a = xpSummary(before);
  const b = xpSummary(after);
  const badge = badges.find((x) => !x.test(before) && x.test(after));
  set({ events: after });
  gain = {
    points, label, key: (gain?.key ?? 0) + 1,
    levelUp: b.level > a.level ? `Level ${b.level}: ${b.name}` : undefined,
    badge: badge?.label,
  };
  gainListeners.forEach((l) => l());
}

// ---- actions ---------------------------------------------------------------

export const actions = {
  toggleTheme: () => set({ theme: snapshot().theme === 'dark' ? 'light' : 'dark' }),
  setPalette: (palette: Palette) => { set({ palette }); award('preset', 10, 'New palette'); },
  shuffle: () => {
    const s = snapshot();
    set({ palette: generatePalette(s.palette, s.locks) });
    award('shuffle', 15, 'Mixed a palette');
  },
  toggleLock: (i: number) => set({ locks: snapshot().locks.map((v, j) => (j === i ? !v : v)) }),
  setRenderer: (renderer: RendererPref) => set({ renderer }),
  resetXp: () => set({ events: {} }),
};
