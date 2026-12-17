'use client';
import Link from 'next/link';
import { useState } from 'react';
import Cover from '@/components/ui/Cover';
import { Icon } from '@/components/ui/icons';
import SectionHead from '@/components/ui/SectionHead';
import { projects, type Project } from '@/content/projects';
import { levels } from '@/content/site';

const filters = ['All', 'AI', 'Backend', 'Fullstack', 'Frontend'] as const;

function Card({ p }: { p: Project }) {
  return (
    <article className="box pcard" data-reveal>
      <Cover project={p} />
      {(p.featured || p.status) && <span className={`sticker mono left-4 top-4 ${p.featured ? 'bg-4' : 'bg-5'}`}>{p.featured && <Icon name="star" size={15} />}{p.featured ? 'Featured' : p.status}</span>}
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <p className="mono text-mute">{p.kind}</p>
        <h3 className="mt-3 text-[clamp(25px,2.6vw,40px)] uppercase"><Link href={`/projects/${p.slug}`} className="after:absolute after:inset-0 after:z-[1] after:content-['']">{p.title}</Link></h3>
        <p className="mt-3 max-w-[46ch] text-mute">{p.summary}</p>
        <p className="mb-5 mt-4 flex flex-wrap gap-2">{p.tags.map((t) => <span key={t} className="tag">{t}</span>)}</p>
        <p className="mono mt-auto flex flex-wrap items-center gap-x-6 gap-y-2" style={{ fontSize: 14 }}>
          <span className="flex items-center gap-1.5 font-bold">Case study <Icon name="arrow" size={17} /></span>
          {p.repo && <a className="relative z-[2] flex items-center gap-1.5 py-2 underline underline-offset-4" href={p.repo} target="_blank" rel="noopener noreferrer"><Icon name="github" size={17} /> Code<span className="sr-only"> for {p.title}</span></a>}
          {p.live && <a className="relative z-[2] py-2 underline underline-offset-4" href={p.live.startsWith('/') ? p.live.slice(1) : p.live} {...(p.live.startsWith('/') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}>{p.liveLabel ?? 'Live demo'}<span className="sr-only"> for {p.title}</span></a>}
        </p>
      </div>
    </article>
  );
}

export default function Projects() {
  const [f, setF] = useState<(typeof filters)[number]>('All');
  const l = levels[1];
  const shown = projects.filter((p) => f === 'All' || p.filter === f);
  return (
    <section id="projects" className="section">
      <div className="shell">
        <SectionHead n={l.n} color={l.color} kicker={l.kicker} title={l.title} intro={l.intro} />
        <div className="mt-9 flex flex-wrap gap-2.5" role="group" aria-label="Filter projects">
          {filters.map((x) => <button key={x} className="pill mono" aria-pressed={f === x} onClick={() => setF(x)}>{x} <span className="opacity-70">{x === 'All' ? projects.length : projects.filter((p) => p.filter === x).length}</span></button>)}
        </div>
        <div className="mt-9 grid gap-7 md:grid-cols-2">{shown.map((p) => <Card key={p.slug} p={p} />)}</div>
      </div>
    </section>
  );
}
