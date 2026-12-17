import { milestones } from '@/content/experience';
import { projects } from '@/content/projects';
import { site } from '@/content/site';
import { skillGroups } from '@/content/skills';

/** Everything the site says about me, as plain passages. Feeds the retrieval demo and the offline assistant. */
export interface Passage { source: string; text: string; /** Extra words that should find this passage. */ keys: string }
export const passages: Passage[] = [
  { source: 'About', text: site.intro, keys: 'experience years current overall summary' },
  { source: 'About', text: site.about[0], keys: 'Jio frontend build work current role' },
  { source: 'About', text: site.about[1], keys: 'frontend fullstack frontend fullstack more Applied AI focus Applied AI focus backend study' },
  ...milestones.map((m) => ({ source: `Experience: ${m.title}`, text: `${m.org}, ${m.when}. ${m.title}. ${m.text}`, keys: `${m.title} ${m.org} ${m.tags.join(' ')}` })),
  ...projects.flatMap((p) => [
    { source: `Project: ${p.title}`, text: `${p.title}. ${p.summary} Built with ${p.tags.join(', ')}.`, keys: `${p.title} ${p.title} project` },
    ...p.sections.map((s) => ({ source: `Project: ${p.title}`, text: `${p.title}. ${s.body.join(' ')}`, keys: p.title })),
    ...(p.results ? [{ source: `Project: ${p.title}`, text: `${p.title} results: ${p.results.map((r) => `${r.value} ${r.label}`).join('; ')}. ${p.resultsNote ?? ''}`, keys: `${p.title} ${p.title} performance work results latency speed score` }] : []),
  ]),
  ...skillGroups.flatMap((g) => g.skills.map((s) => ({ source: `Skills: ${s.name}`, text: `${s.name}. ${s.note}`, keys: `${s.name} ${g.label} skill` }))),
];

export const demoDocument = [
  site.about.join(' '),
  ...milestones.map((m) => `${m.org}, ${m.when}: ${m.text}`),
  ...projects.slice(0, 3).map((p) => `${p.title}. ${p.summary} ${p.sections.map((s) => s.body.join(' ')).join(' ')} ${(p.results ?? []).map((r) => `${r.value} ${r.label}.`).join(' ')} ${p.resultsNote ?? ''}`),
].join(' ');
