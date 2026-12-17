'use client';
import { useRef, useState } from 'react';
import Backdrop from '@/components/gpu/Backdrop';
import Burst from '@/components/ui/Burst';
import { Icon } from '@/components/ui/icons';
import { levels, site } from '@/content/site';
import { award } from '@/lib/store';

export default function Hero() {
  const [v, setV] = useState(0.06);
  const warp = useRef(0.06);
  const change = (n: number) => {
    setV(n);
    warp.current = n;
    if (n > 0.5) award('warp', 15, 'Bent the background');
    if (n > 0.94) award('warp-max', 10, 'Full warp');
  };
  let i = 0;
  return (
    <section id="home" className="hero" aria-label="Introduction">
      <Backdrop warp={warp} />
      <div className="shell hero-in">
        <div className="flex flex-wrap gap-2.5">
          <span className="pill bg-5 on mono" style={{ borderColor: 'var(--black)' }}>{site.location}</span>
          <a href="#contact" className="pill bg-4 on mono !whitespace-normal" style={{ borderColor: 'var(--black)' }}><span className="blink h-2.5 w-2.5 rounded-full bg-current" />{site.availability}</a>
        </div>
        <h1>
          <span className="sr-only">{site.name}</span>
          {[site.firstName, site.lastName].map((word) => (
            <span className="ln" aria-hidden="true" key={word}>{[...word].map((ch) => <span key={i} style={{ ['--i' as string]: i++ }}>{ch}</span>)}</span>
          ))}
        </h1>
        <div className="hero-card">
          <p className="wide mb-2 text-[1.08em]" style={{ fontWeight: 800, lineHeight: 1.15 }}>{site.headline}</p>
          <p>{site.intro}</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <div className="drag" style={{ ['--v' as string]: v }}>
          <span className="drag-label" style={v < 0.5 ? { right: 26 } : { left: 26 }}>{v > 0.94 ? 'Full warp. Scroll on' : v > 0.5 ? 'Keep going' : <>Drag to bend<span className="hidden sm:inline"> the background</span></>}</span>
          <span className="drag-knob" aria-hidden="true"><Burst size={88} color={4} className="!h-full !w-full"><Icon name={v > 0.94 ? 'check' : 'star'} size={26} /></Burst></span>
          <input type="range" min={0} max={1} step={0.01} value={v} onChange={(e) => change(Number(e.target.value))} aria-label="Bend the background" />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <a href="#projects" className="pill big bg-1" style={{ borderColor: 'var(--black)', boxShadow: '5px 6px 0 var(--black)' }}>See my work</a>
          <a href="#contact" className="pill big" style={{ borderColor: 'var(--black)', boxShadow: '5px 6px 0 var(--black)' }}>Contact me</a>
        </div>
        </div>
        <nav aria-label="Levels" className="flex flex-wrap gap-3">
          {levels.map((l) => (
            <a key={l.id} href={`#${l.id}`} className="level-pill"><i className={`bg-${l.color}`}>{l.n}</i>{l.label}<span className="mono hidden items-center gap-1.5 opacity-75 sm:flex"><Icon name="open" size={16} />Open</span></a>
          ))}
        </nav>
      </div>
    </section>
  );
}
