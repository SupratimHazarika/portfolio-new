'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '@/components/ui/icons';
import { useReducedMotion } from '@/lib/hooks';
import { categories, type Activity } from '@/lib/github';
import { readableOn } from '@/lib/palette';
import { award, useApp } from '@/lib/store';

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const SIZE = 760;
const MID = SIZE / 2;
const HOLE = 92;
const RIM = 292;
const BALL = 6.4;

/** Ball positions for one month, filling rows outwards from the hole. */
function slots(month: number, n: number) {
  const out: [number, number][] = [];
  const mid = -Math.PI / 2 + (month / 12) * Math.PI * 2;
  for (let r = HOLE + 12; out.length < n && r < RIM; r += BALL * 1.9) {
    const fit = Math.max(1, Math.floor((r * 0.37) / (BALL * 2.02)));
    for (let i = 0; i < fit && out.length < n; i++) {
      const a = mid + ((i - (fit - 1) / 2) * BALL * 2.05) / r;
      out.push([MID + Math.cos(a) * r, MID + Math.sin(a) * r]);
    }
  }
  return out;
}

export default function GithubRadial({ initial }: { initial: Activity }) {
  const years = Object.keys(initial.years);
  const [year, setYear] = useState(years[years.length - 1]);
  const [on, setOn] = useState([true, true, true, true, true]);
  const [month, setMonth] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const { palette } = useApp();
  const reduced = useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const balls = useRef<{ x: number; y: number; tx: number; ty: number; c: number; m: number; s: number }[]>([]);
  const touch = () => award('github', 15, 'Explored the activity chart');

  const raw = useMemo(() => months.map((_, m) => categories.map((_, c) => (year === 'all' ? years : [year]).reduce((sum, y) => sum + (initial.years[y]?.[m]?.[c] ?? 0), 0))), [year, years, initial]);
  const totals = categories.map((_, c) => raw.reduce((a, m) => a + m[c], 0));
  const total = totals.reduce((a, t, c) => a + (on[c] ? t : 0), 0);
  const unit = useMemo(() => {
    const top = Math.max(1, ...raw.map((m) => m.reduce((a, b) => a + b, 0)));
    return [1, 2, 5, 10, 20, 50, 100].find((u) => top / u <= 80) ?? Math.ceil(top / 80);
  }, [raw]);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    el.width = SIZE * dpr;
    el.height = SIZE * dpr;

    const target = raw.flatMap((cats, m) => {
      const list = cats.flatMap((n, c) => (on[c] && n ? Array<number>(Math.max(1, Math.round(n / unit))).fill(c) : []));
      return slots(m, list.length).map(([tx, ty], i) => ({ tx, ty, c: list[i], m }));
    });
    const old = balls.current;
    balls.current = target.map((t, i) => ({ ...t, x: old[i]?.x ?? MID, y: old[i]?.y ?? MID, s: 0.08 + ((i * 37) % 50) / 500 }));

    // One pre-rendered ball per colour keeps hundreds of them cheap.
    const R = BALL;
    const sprites = palette.map((color) => {
      const s = document.createElement('canvas');
      s.width = s.height = (R * 2 + 4) * dpr;
      const x = s.getContext('2d')!;
      x.scale(dpr, dpr);
      x.beginPath(); x.arc(R + 2, R + 2, R - 0.4, 0, 7); x.fillStyle = color; x.fill(); x.lineWidth = 2; x.strokeStyle = '#0b0a0a'; x.stroke();
      x.beginPath(); x.arc(R + 0.2, R + 0.1, R * 0.26, 0, 7); x.fillStyle = 'rgba(255,255,255,.75)'; x.fill();
      return s;
    });
    const line = getComputedStyle(el).getPropertyValue('--sand');
    let raf = 0;
    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.strokeStyle = line; ctx.lineWidth = 3;
      for (const r of [HOLE, RIM]) { ctx.beginPath(); ctx.arc(MID, MID, r, 0, 7); ctx.stroke(); }
      let moving = false;
      for (const b of balls.current) {
        if (reduced) { b.x = b.tx; b.y = b.ty; }
        b.x += (b.tx - b.x) * b.s; b.y += (b.ty - b.y) * b.s;
        if (Math.abs(b.tx - b.x) + Math.abs(b.ty - b.y) > 0.3) moving = true;
        ctx.globalAlpha = month === null || month === b.m ? 1 : 0.22;
        ctx.drawImage(sprites[b.c], b.x - R - 2, b.y - R - 2, R * 2 + 4, R * 2 + 4);
      }
      ctx.globalAlpha = 1;
      raf = moving ? requestAnimationFrame(draw) : 0;
    };
    // Wait until it is on screen so the balls are seen flying out.
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !raf) draw(); }, { threshold: 0.15 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [raw, on, unit, palette, month, reduced, table]);

  const shownMonth = month !== null ? raw[month] : null;
  const sample = initial.source === 'sample';
  return (
    <div>
      <p className={`pill mono !h-auto !whitespace-normal ${sample ? 'bg-5' : ''}`}><span className="h-2.5 w-2.5 flex-none rounded-full bg-current" />{sample ? 'Sample data. These are not my real numbers' : 'Live from the GitHub API'}</p>
      <div className="mt-7 flex flex-wrap items-center gap-2.5" role="group" aria-label="Year">
        {[...years, 'all'].map((y) => <button key={y} className="pill mono" aria-pressed={year === y} onClick={() => { setYear(y); touch(); }}>{y === 'all' ? 'All years' : y}</button>)}
        <span className="flex-1" />
        <button className="pill mono" aria-pressed={table} onClick={() => { setTable(!table); touch(); }}><Icon name="table" size={17} /> Data table</button>
      </div>
      <div className="mt-3.5 flex flex-wrap gap-2.5" role="group" aria-label="Contribution types">
        {categories.map((c, i) => <button key={c} className={`pill mono ${on[i] ? `bg-${i + 1}` : ''}`} aria-pressed={on[i]} style={{ opacity: on[i] ? 1 : 0.65, background: on[i] ? undefined : 'var(--card)', color: on[i] ? readableOn(palette[i]) : undefined }} onClick={() => { setOn(on.map((v, j) => (j === i ? !v : v))); touch(); }}><span className="h-3 w-3 rounded-full" style={{ background: on[i] ? 'currentColor' : `var(--c${i + 1})` }} />{c} <span className="opacity-80">{totals[i]}</span></button>)}
      </div>
      {table ? (
        <div className="box mt-8 overflow-x-auto p-4 sm:p-6">
          <table className="tbl min-w-[680px]"><caption className="mono pb-3 text-left">{sample ? 'Sample data' : 'GitHub contributions'}, {year === 'all' ? `${years[0]}–${years[years.length - 1]}` : year}</caption>
            <thead><tr><th scope="col">Month</th>{categories.map((c) => <th scope="col" key={c}>{c}</th>)}</tr></thead>
            <tbody>{months.map((m, i) => <tr key={m}><th scope="row">{m}</th>{raw[i].map((v, j) => <td key={j}>{v}</td>)}</tr>)}</tbody>
            <tfoot><tr><th scope="row">Total</th>{totals.map((t, i) => <td key={i}><strong>{t}</strong></td>)}</tr></tfoot></table>
        </div>
      ) : (
        <div className="mt-6 grid items-center gap-8 lg:grid-cols-[1.5fr_1fr]">
          <div className="relative mx-auto aspect-square w-full max-w-[760px]">
            <canvas ref={canvas} className="h-full w-full" role="img" aria-label={`${sample ? 'Sample data: ' : ''}${total} contributions by month. Use the data table button for exact numbers.`} />
            <div className="pointer-events-none absolute inset-0 grid place-items-center text-center"><span><b className="wide block text-[clamp(22px,4vw,46px)] italic leading-none">{total}</b><span className="mono" style={{ fontSize: 'clamp(8px,1.1vw,12px)' }}>{sample ? 'sample total' : 'contributions'}</span></span></div>
            {months.map((m, i) => {
              const a = -Math.PI / 2 + (i / 12) * Math.PI * 2;
              return <button key={m} className={`mono absolute grid h-11 w-11 place-items-center rounded-full ${month === i ? 'bg-4' : ''}`} style={{ left: `${50 + Math.cos(a) * 44.5}%`, top: `${50 + Math.sin(a) * 44.5}%`, translate: '-50% -50%' }} aria-pressed={month === i} onMouseEnter={() => setMonth(i)} onMouseLeave={() => setMonth(null)} onClick={() => { setMonth(month === i ? null : i); touch(); }}>{m}</button>;
            })}
          </div>
          <div className="box p-6 sm:p-8" aria-live="polite">
            <h4 className="wide text-3xl italic">{month === null ? (year === 'all' ? 'All years' : year) : months[month]}</h4>
            <ul className="mt-5 grid gap-3">{categories.map((c, i) => <li key={c} className="flex items-center justify-between gap-4"><span className="flex items-center gap-3"><i className={`h-5 w-5 rounded-full border-[3px] border-line bg-${i + 1}`} />{c}</span><strong className="tabular-nums">{(shownMonth ?? totals)[i]}</strong></li>)}</ul>
            <p className="mt-6 text-mute">{unit === 1 ? 'One ball is one contribution.' : `One ball is about ${unit} contributions.`} Pick a month to focus on it.</p>
          </div>
        </div>
      )}
    </div>
  );
}
