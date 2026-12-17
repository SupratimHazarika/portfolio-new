'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Icon } from '@/components/ui/icons';
import { getProject } from '@/content/projects';
import { skillGroups } from '@/content/skills';
import { award } from '@/lib/store';

const tilt = [-2, 1.5, -1, 2, 0, -1.5, 1];

export default function Skills() {
  const [sel, setSel] = useState({ g: 2, s: 0 });
  const group = skillGroups[sel.g];
  const skill = group.skills[sel.s];
  const pick = (g: number, s: number) => { setSel({ g, s }); award(`skill:${skillGroups[g].id}`, 5, `Looked into ${skillGroups[g].label}`); };
  return (
    <div className="shell mt-28">
      <h3 className="text-[clamp(32px,5vw,72px)] italic" data-reveal>What I work with</h3>
      <p className="sec-intro !mt-4" data-reveal>No percentage bars. Pick a tool to see where I’ve used it.</p>
      <div className="mt-10 grid gap-7 lg:grid-cols-[1.55fr_1fr]">
        <div className="grid gap-9">
          {skillGroups.map((g, gi) => (
            <section key={g.id} aria-label={g.label}>
              <p className="mb-3 flex flex-wrap items-baseline gap-x-3"><strong className="wide text-xl">{g.label}</strong><span className="text-mute">{g.blurb}</span></p>
              <div className="flex flex-wrap gap-2.5">
                {g.skills.map((s, si) => {
                  const on = sel.g === gi && sel.s === si;
                  return (
                    <button key={s.name} className={`pill font-bold ${on ? `bg-${g.color}` : ''}`} style={{ rotate: on ? '0deg' : `${tilt[(gi * 3 + si) % 7]}deg` }} aria-pressed={on}
                      onClick={() => pick(gi, si)} onMouseEnter={() => setSel({ g: gi, s: si })}>{s.name}</button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div className={`box bg-${group.color} p-7 sm:p-9`} style={{ minHeight: 330 }}>
            <p className="mono">{group.label}</p>
            <h4 className="wide mt-4 text-[clamp(32px,3.3vw,52px)] italic">{skill.name}</h4>
            <p className="mt-5 text-xl leading-snug">{skill.note}</p>
            {skill.projects && (
              <div className="mt-6 flex flex-wrap gap-2.5">
                {skill.projects.map((slug) => <Link key={slug} href={`/projects/${slug}`} className="pill font-semibold">{getProject(slug)?.title} <Icon name="arrow" size={16} /></Link>)}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
