'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Art from '@/components/ui/Art';
import Burst from '@/components/ui/Burst';
import { Icon } from '@/components/ui/icons';
import { eras, milestones } from '@/content/experience';
import { useReducedMotion } from '@/lib/hooks';
import { award } from '@/lib/store';

const W = 5200;
const wave = (i: number) => {
  let d = `M-40 ${40 + i * 44}`;
  for (let x = -40; x <= W; x += 40) {
    const y = 34 + i * 42 + Math.sin(x / 210 + i * 0.7) * 17 + Math.sin(x / 97 + i * 1.9) * 5;
    d += `L${x} ${y.toFixed(1)}`;
  }
  return `${d}V420H-40Z`;
};
const waves = [1, 2, 3, 4, 5, 0].map((c, i) => ({ c, d: wave(i) }));

export default function Timeline() {
  const track = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [at, setAt] = useState(0);
  const touched = useRef(false);
  const reduced = useReducedMotion();
  const era = eras.find((e) => e.id === milestones[at].era)!;

  const stops = () => Array.from(track.current?.querySelectorAll<HTMLElement>('.stop') ?? []);

  const sync = useCallback(() => {
    const t = track.current;
    if (!t) return;
    const max = t.scrollWidth - t.clientWidth;
    const p = max > 0 ? t.scrollLeft / max : 0;
    // As the track travels, the "current" point slides from its left edge to its right edge.
    const probe = t.scrollLeft + p * t.clientWidth;
    const items = Array.from(t.querySelectorAll<HTMLElement>('.stop'));
    let next = 0;
    items.forEach((el, i) => { if (el.offsetLeft <= probe + 4) next = i; });
    if (p > 0.995) next = items.length - 1;
    setAt(next);
    if (bar.current) bar.current.style.transform = `scaleX(${Math.max(0.04, p)})`;
    svg.current?.querySelectorAll<SVGPathElement>('path').forEach((el, i) => { el.style.transform = `translateX(${(-p * (260 + i * 230)).toFixed(1)}px)`; });
    if (touched.current) award(`era:${milestones[next].era}`, 10, `Visited ${eras.find((e) => e.id === milestones[next].era)!.org}`);
  }, []);

  useEffect(() => {
    const t = track.current;
    if (!t) return;
    let raf = 0;
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; sync(); }); };
    t.addEventListener('scroll', onScroll, { passive: true });
    const ro = new ResizeObserver(onScroll);
    ro.observe(t);

    // Mouse drag; touch and trackpads already scroll natively.
    let down: { x: number; left: number } | null = null;
    const pd = (e: PointerEvent) => { if (e.pointerType === 'mouse' && e.button === 0) { down = { x: e.clientX, left: t.scrollLeft }; touched.current = true; } else touched.current = true; };
    const pm = (e: PointerEvent) => {
      if (!down) return;
      if (Math.abs(e.clientX - down.x) > 4) t.classList.add('dragging');
      t.scrollLeft = down.left - (e.clientX - down.x);
    };
    const pu = () => { down = null; t.classList.remove('dragging'); };
    const wheel = () => { touched.current = true; };
    t.addEventListener('pointerdown', pd);
    t.addEventListener('wheel', wheel, { passive: true });
    window.addEventListener('pointermove', pm);
    window.addEventListener('pointerup', pu);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      t.removeEventListener('scroll', onScroll);
      t.removeEventListener('pointerdown', pd);
      t.removeEventListener('wheel', wheel);
      window.removeEventListener('pointermove', pm);
      window.removeEventListener('pointerup', pu);
    };
  }, [sync]);

  /** Scrolls so that `sync` lands on stop i, inverting the probe above. */
  const go = (i: number) => {
    const t = track.current;
    const el = stops()[i];
    if (!t || !el) return;
    touched.current = true;
    const max = t.scrollWidth - t.clientWidth;
    const left = i === 0 ? 0 : i === milestones.length - 1 ? max : (el.offsetLeft + el.offsetWidth * 0.35) / (1 + t.clientWidth / Math.max(1, max));
    t.scrollTo({ left: Math.min(max, left), behavior: reduced ? 'auto' : 'smooth' });
    award(`era:${milestones[i].era}`, 10, `Visited ${eras.find((e) => e.id === milestones[i].era)!.org}`);
  };

  return (
    <div className="mt-14">
      <div className="shell flex flex-wrap items-center gap-3.5">
        {eras.map((e) => {
          const items = milestones.map((m, i) => ({ m, i })).filter(({ m }) => m.era === e.id);
          const on = e.id === era.id;
          return (
            <button key={e.id} className={`era ${on ? `bg-${e.color}` : ''}`} aria-current={on ? 'true' : undefined} onClick={() => go(items[0].i)} aria-label={`${e.label}: ${e.org}`}>
              <span className="wide yr">{e.label}</span>
              <span className="dots" aria-hidden="true">{items.map(({ i }) => <i key={i} className={i === at ? 'on' : ''} />)}</span>
            </button>
          );
        })}
        <span className="flex-1" />
        <span className="mono text-base" aria-live="polite" aria-label={`Milestone ${at + 1} of ${milestones.length}`}>{String(at + 1).padStart(2, '0')} / {milestones.length}</span>
        <span className="flex gap-3">
        <button className="round" onClick={() => go(at - 1)} disabled={at === 0} aria-label="Previous milestone"><Icon name="left" /></button>
        <button className="round" onClick={() => go(at + 1)} disabled={at === milestones.length - 1} aria-label="Next milestone"><Icon name="right" /></button>
        </span>
      </div>
      <div className="tl">
        <div className="waves" aria-hidden="true">
          <svg ref={svg} width={W} height="285" viewBox={`0 0 ${W} 285`}>
            {waves.map(({ c, d }) => <path key={c} d={d} fill={c ? `var(--c${c})` : 'var(--paper)'} />)}
          </svg>
        </div>
        <div className="ghost" aria-hidden="true"><Burst size={112} color={era.color} /><b className="wide">{era.label}</b></div>
        <div className="track" ref={track} tabIndex={0} role="region" aria-label="Career timeline, scrolls sideways" onKeyDown={(e) => {
          if (e.key === 'ArrowRight' && at < milestones.length - 1) { e.preventDefault(); go(at + 1); }
          if (e.key === 'ArrowLeft' && at > 0) { e.preventDefault(); go(at - 1); }
        }}>
          {milestones.map((m) => (
            <article className="stop" key={m.id}>
              <div className="thumb"><Art name={m.art} /></div>
              <p className="mono mt-5">{m.when}</p>
              <h3 className="mt-2 text-[27px]">{m.title}</h3>
              <p className="mt-1 font-semibold">{m.org}</p>
              <p className="mt-2 text-mute">{m.text}</p>
              <p className="mt-3 flex flex-wrap gap-2">{m.tags.map((t) => <span className="tag" key={t}>{t}</span>)}</p>
            </article>
          ))}
        </div>
        <div className="shell mt-6 flex items-center gap-6">
          <span className="block h-2 flex-1 overflow-hidden rounded-full bg-sand" aria-hidden="true"><span ref={bar} className="block h-full origin-left rounded-full" style={{ background: 'linear-gradient(90deg, var(--c1), var(--c2), var(--c3), var(--c4), var(--c5))', transform: 'scaleX(.04)' }} /></span>
          <span className="mono hidden sm:block">← Drag, swipe or use the arrow keys →</span>
        </div>
      </div>
    </div>
  );
}
