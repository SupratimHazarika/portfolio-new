export type Palette = [string, string, string, string, string];
export interface Preset { id: string; name: string; colors: Palette }

/** Slots run dark to light, so contrast and thumbnail tinting hold up in every palette. */
export const presets: Preset[] = [
  { id: 'arcade', name: 'Arcade', colors: ['#1d0fa3', '#9a1fc4', '#3da5a8', '#5edc77', '#f1f04c'] },
  { id: 'sunburst', name: 'Sunburst', colors: ['#450a0a', '#dc2626', '#f97316', '#fde047', '#67e8f9'] },
  { id: 'monsoon', name: 'Monsoon', colors: ['#12305f', '#1f7a6d', '#f2677a', '#8fd3ff', '#f7e27c'] },
  { id: 'masala', name: 'Masala', colors: ['#5b1240', '#d62839', '#f77f00', '#fcbf49', '#b7e08f'] },
  { id: 'night-bus', name: 'Night bus', colors: ['#16163f', '#4b3bff', '#ff5da2', '#ffb13d', '#c6ff5e'] },
];
export const defaultPalette = presets[0].colors;

export function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function luminance(hex: string) {
  const [r, g, b] = hexToRgb(hex).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Black or white, whichever has the higher WCAG contrast. */
export function readableOn(hex: string) {
  const l = luminance(hex);
  return 1.05 / (l + 0.05) > (l + 0.05) / 0.05 ? '#ffffff' : '#0b0a0a';
}

function oklchToHex(l: number, c: number, hDeg: number): string {
  const h = (hDeg * Math.PI) / 180;
  for (let chroma = c; chroma >= 0; chroma -= 0.01) {
    const a = chroma * Math.cos(h);
    const b = chroma * Math.sin(h);
    const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const rgb = [
      4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
      -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
      -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
    ];
    if (rgb.every((v) => v >= -0.002 && v <= 1.002)) {
      return '#' + rgb.map((v) => {
        const x = Math.min(1, Math.max(0, v));
        const s = x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
        return Math.round(s * 255).toString(16).padStart(2, '0');
      }).join('');
    }
  }
  return '#808080';
}

const schemes = [
  [0, 40, -75, -125, -170],
  [0, 120, 150, 190, 240],
  [0, -30, 100, 130, 180],
  [0, 70, 110, 150, 265],
  [0, 180, 205, 50, 90],
];

export function generatePalette(current: Palette, locks: boolean[]): Palette {
  const base = Math.random() * 360;
  const scheme = schemes[Math.floor(Math.random() * schemes.length)];
  const L = [0.32, 0.54, 0.68, 0.81, 0.93];
  const C = [0.2, 0.24, 0.17, 0.19, 0.16];
  return current.map((color, i) =>
    locks[i] ? color : oklchToHex(L[i], C[i], base + scheme[i] + (Math.random() - 0.5) * 16),
  ) as Palette;
}

export function paletteVars(palette: Palette): Record<string, string> {
  const vars: Record<string, string> = {};
  palette.forEach((c, i) => {
    vars[`--c${i + 1}`] = c;
    vars[`--on${i + 1}`] = readableOn(c);
  });
  return vars;
}
