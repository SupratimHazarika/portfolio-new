import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Award from '@/components/ui/Award';
import Burst from '@/components/ui/Burst';
import Cover from '@/components/ui/Cover';
import Flow from '@/components/ui/Flow';
import { Icon } from '@/components/ui/icons';
import { getProject, projects } from '@/content/projects';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => projects.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProject((await params).slug);
  return p ? { title: p.title, description: p.summary, openGraph: { title: p.title, description: p.summary } } : {};
}

export default async function CaseStudy({ params }: Props) {
  const { slug } = await params;
  const i = projects.findIndex((p) => p.slug === slug);
  if (i < 0) notFound();
  const p = projects[i];
  const next = projects[(i + 1) % projects.length];
  const color = (i % 5) + 1;
  return (
    <article>
      <Award id={`case:${p.slug}`} points={20} label="Opened a case study" />
      <header className={`case-hero bg-${color}`}>
        <span className="pointer-events-none absolute -right-20 -top-10 hidden md:block" aria-hidden="true"><Burst size={460} color={(color % 5) + 1} spin /></span>
        <div className="shell relative pb-14 pt-36 sm:pt-44">
          <Link href="/#projects" className="pill mono"><Icon name="left" size={17} /> All projects</Link>
          <h1 className="mt-9 max-w-[14ch] break-words pl-[.05em]">{p.title}</h1>
          <p className="hero-card mt-8">{p.summary}</p>
          <div className="mt-6 flex flex-wrap gap-2.5"><span className="pill mono">{p.kind}</span>{p.status && <span className="pill bg-5 mono">{p.status}</span>}</div>
        </div>
      </header>
      <div className="shell grid gap-12 py-16 lg:grid-cols-[1fr_330px]">
        <div>
          <div className="box overflow-hidden [&_.cover]:border-b-0"><Cover project={p} priority sizes="(min-width: 1000px) 62vw, 94vw" /></div>
          {p.results && (
            <section className="mt-12" aria-label="Results">
              <dl className="grid gap-4 sm:grid-cols-3">{p.results.map((r, j) => <div key={r.label} className={`box bg-${[4, 5, 3][j]} flex flex-col-reverse justify-end p-6`}><dt className="mt-2 font-semibold leading-tight">{r.label}</dt><dd className="wide text-[clamp(32px,3.4vw,50px)] italic">{r.value}</dd></div>)}</dl>
              {p.resultsNote && <p className="mt-4 text-mute">{p.resultsNote}</p>}
            </section>
          )}
          {p.sections.map((s) => <section key={s.heading} className="mt-14"><h2 className="text-[clamp(28px,3.4vw,48px)]">{s.heading}</h2>{s.body.map((b) => <p key={b.slice(0, 24)} className="mt-5 max-w-[66ch] text-[19px]">{b}</p>)}</section>)}
        </div>
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="box p-6">
            <h2 className="text-xl">Built with</h2>
            <p className="mt-4 flex flex-wrap gap-2">{p.tags.map((t) => <span className="tag" key={t}>{t}</span>)}</p>
            <div className="mt-6 grid gap-3">
              {p.live && (p.live.startsWith('/') ? <Link className="pill bg-4 font-bold" href={p.live}>{p.liveLabel}</Link> : <a className="pill bg-4 font-bold" href={p.live} target="_blank" rel="noopener noreferrer">Live demo <Icon name="arrow" size={16} /></a>)}
              {p.repo && <a className="pill font-bold" href={p.repo} target="_blank" rel="noopener noreferrer"><Icon name="github" /> View the code</a>}
              {p.linkNote && <p className="text-mute">{p.linkNote}</p>}
            </div>
          </div>
        </aside>
        {p.flow && <div className="lg:col-span-2"><Flow id={p.slug} title={p.flow.title} nodes={p.flow.nodes} /></div>}
      </div>
      <Link href={`/projects/${next.slug}`} className={`bg-${(color % 5) + 1} block border-t-[6px] border-black pb-32 pt-14`}>
        <span className="shell block"><span className="mono">Next project</span><span className="wide mt-4 flex items-center gap-5 text-[clamp(36px,7vw,110px)] uppercase italic leading-none">{next.title}<Icon name="right" size={56} /></span></span>
      </Link>
    </article>
  );
}
