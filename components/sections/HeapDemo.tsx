'use client';
import { useRef, useState } from 'react';
import { award } from '@/lib/store';

interface Node { id: number; v: number }
const seedHeap: Node[] = [3, 8, 5, 14, 11, 9].map((v, id) => ({ id, v }));
const pos = (i: number) => {
  const level = Math.floor(Math.log2(i + 1));
  const inRow = i + 1 - 2 ** level;
  return { x: ((inRow + 0.5) / 2 ** level) * 600, y: 42 + level * 82 };
};

/** The min-heap from my parking lot design, which always hands out the nearest free spot. */
export default function HeapDemo() {
  const [heap, setHeap] = useState(seedHeap);
  const [msg, setMsg] = useState('The smallest number is always at the top: the nearest free spot.');
  const next = useRef(100);

  const insert = () => {
    const used = new Set(heap.map((n) => n.v));
    const free = Array.from({ length: 40 }, (_, i) => i + 1).filter((v) => !used.has(v));
    const node = { id: next.current++, v: free[Math.floor(Math.random() * free.length)] };
    const h = [...heap, node];
    let i = h.length - 1;
    let swaps = 0;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (h[i].v >= h[p].v) break;
      [h[i], h[p]] = [h[p], h[i]];
      i = p; swaps++;
    }
    setHeap(h);
    setMsg(`Spot ${node.v} is free again. It moved up ${swaps} ${swaps === 1 ? 'level' : 'levels'}.`);
    award('heap', 15, 'Balanced a heap');
  };
  const extract = () => {
    const h = [...heap];
    const min = h[0];
    const last = h.pop()!;
    let swaps = 0;
    if (h.length) {
      h[0] = last;
      let i = 0;
      for (;;) {
        let s = i;
        for (const c of [2 * i + 1, 2 * i + 2]) if (c < h.length && h[c].v < h[s].v) s = c;
        if (s === i) break;
        [h[i], h[s]] = [h[s], h[i]];
        i = s; swaps++;
      }
    }
    setHeap(h);
    setMsg(`Parked in spot ${min.v}, the nearest one. The heap settled in ${swaps} ${swaps === 1 ? 'swap' : 'swaps'}.`);
    award('heap', 15, 'Balanced a heap');
  };
  return (
    <div className="box p-6 sm:p-8">
      <h4 className="wide text-2xl sm:text-3xl">The heap behind the parking lot</h4>
      <p className="mt-3 text-mute">My parking lot design uses a hand-written min-heap, so finding the nearest spot never means scanning them all.</p>
      <svg viewBox="0 0 600 335" className="mt-4 block w-full" role="img" aria-label={`Min-heap holding ${heap.map((n) => n.v).join(', ') || 'nothing'}`}>
        {heap.map((n, i) => { if (!i) return null; const a = pos(i); const b = pos((i - 1) >> 1); return <path key={`e${i}`} d={`M${a.x} ${a.y}L${b.x} ${b.y}`} stroke="var(--line)" strokeWidth="5" />; })}
        {heap.map((n, i) => { const p = pos(i); return (
          <g key={n.id} style={{ transform: `translate(${p.x}px, ${p.y}px)`, transition: 'transform .6s var(--spring)' }}>
            <circle r="29" fill={`var(--c${i === 0 ? 4 : 3})`} stroke="var(--line)" strokeWidth="5" /><text textAnchor="middle" dy="7" fontSize="21" fontWeight="900" fill={`var(--on${i === 0 ? 4 : 3})`}>{n.v}</text>
          </g>); })}
      </svg>
      <p className="min-h-[3.2em] font-semibold" aria-live="polite">{msg}</p>
      <div className="mt-2 flex flex-wrap gap-2.5"><button className="pill bg-4 font-bold" onClick={extract} disabled={!heap.length}>Park a car</button><button className="pill bg-5 font-bold" onClick={insert} disabled={heap.length >= 15}>Free a spot</button></div>
    </div>
  );
}
