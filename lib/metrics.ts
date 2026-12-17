export const tokenize = (s: string) => s.toLowerCase().match(/[a-z0-9]+(?:['’.-][a-z0-9]+)*/g) ?? [];

function ngrams(tokens: string[], n: number) {
  const m = new Map<string, number>();
  for (let i = 0; i + n <= tokens.length; i++) {
    const g = tokens.slice(i, i + n).join(' ');
    m.set(g, (m.get(g) ?? 0) + 1);
  }
  return m;
}
function overlap(a: Map<string, number>, b: Map<string, number>) {
  let hit = 0;
  a.forEach((c, g) => { hit += Math.min(c, b.get(g) ?? 0); });
  return hit;
}
const size = (m: Map<string, number>) => [...m.values()].reduce((x, y) => x + y, 0);

/** Sentence BLEU-4, one reference, add-one smoothing on n > 1 (Lin & Och, 2004). */
export function bleu(candidate: string, reference: string) {
  const c = tokenize(candidate);
  const r = tokenize(reference);
  if (!c.length || !r.length) return { score: 0, precisions: [0, 0, 0, 0], brevity: 0 };
  const precisions = [1, 2, 3, 4].map((n) => {
    const cg = ngrams(c, n);
    const smooth = n > 1 ? 1 : 0;
    const total = size(cg) + smooth;
    return total ? (overlap(cg, ngrams(r, n)) + smooth) / total : 0;
  });
  const brevity = c.length > r.length ? 1 : Math.exp(1 - r.length / c.length);
  const score = precisions.some((p) => p === 0) ? 0 : brevity * Math.exp(precisions.reduce((a, p) => a + Math.log(p) / 4, 0));
  return { score, precisions, brevity };
}

const prf = (hit: number, c: number, r: number) => {
  const p = c ? hit / c : 0;
  const rec = r ? hit / r : 0;
  return { p, r: rec, f: p + rec ? (2 * p * rec) / (p + rec) : 0 };
};

export function rouge(candidate: string, reference: string) {
  const c = tokenize(candidate);
  const r = tokenize(reference);
  const n = (k: number) => {
    const cg = ngrams(c, k);
    const rg = ngrams(r, k);
    return prf(overlap(cg, rg), size(cg), size(rg));
  };
  let prev = new Array<number>(r.length + 1).fill(0);
  for (const tok of c) {
    const row = [0];
    r.forEach((rt, j) => row.push(tok === rt ? prev[j] + 1 : Math.max(prev[j + 1], row[j])));
    prev = row;
  }
  return { r1: n(1), r2: n(2), rL: prf(prev[r.length], c.length, r.length) };
}

// ---- small retrieval engine (TF-IDF, cosine) --------------------------------

const stop = new Set('a an the and or of to in on at for with is are was were be been it its this that by as from i my me you your do does did what which who how about tell have has had can'.split(' '));
const stem = (w: string) => w.replace(/(?:ing|ies|es|ed|s)$/, (m, at) => (at >= 3 ? '' : m));
const terms = (s: string) => tokenize(s).filter((t) => !stop.has(t)).map(stem);

export function chunkWords(text: string, chunkSize: number, overlapWords: number) {
  const words = text.split(/\s+/).filter(Boolean);
  const step = Math.max(1, chunkSize - overlapWords);
  const out: { text: string; start: number; end: number }[] = [];
  for (let i = 0; i < words.length; i += step) {
    const end = Math.min(words.length, i + chunkSize);
    out.push({ text: words.slice(i, end).join(' '), start: i, end });
    if (end === words.length) break;
  }
  return out;
}

export function rank(query: string, docs: string[]) {
  const tokens = docs.map(terms);
  const df = new Map<string, number>();
  tokens.forEach((t) => new Set(t).forEach((w) => df.set(w, (df.get(w) ?? 0) + 1)));
  const idf = (w: string) => Math.log(1 + docs.length / (1 + (df.get(w) ?? 0)));
  const vec = (t: string[]) => {
    const v = new Map<string, number>();
    t.forEach((w) => v.set(w, (v.get(w) ?? 0) + idf(w)));
    const norm = Math.hypot(...v.values()) || 1;
    v.forEach((x, w) => v.set(w, x / norm));
    return v;
  };
  const q = vec(terms(query));
  return tokens
    .map((t, index) => {
      const d = vec(t);
      let score = 0;
      q.forEach((x, w) => { score += x * (d.get(w) ?? 0); });
      return { index, score };
    })
    .sort((a, b) => b.score - a.score);
}
