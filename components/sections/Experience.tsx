import Image from 'next/image';
import Burst from '@/components/ui/Burst';
import SectionHead from '@/components/ui/SectionHead';
import { levels, site, stats } from '@/content/site';
import Skills from './Skills';
import Timeline from './Timeline';

export default function Experience() {
  const l = levels[0];
  return (
    <section id="experience" className="section">
      <div className="shell"><SectionHead n={l.n} color={l.color} kicker={l.kicker} title={l.title} intro={l.intro} /></div>
      <Timeline />
      <div className="shell mt-28 grid items-center gap-12 lg:grid-cols-[minmax(0,.8fr)_1.2fr]">
        <div className="relative mx-auto w-full max-w-[440px]" data-reveal>
          <div className="box overflow-hidden" style={{ rotate: '-2.5deg' }}>
            <Image src="/me/supratim.jpg" alt="Supratim sitting on a garden bench" width={740} height={740} sizes="(min-width: 1000px) 440px, 90vw" className="block h-auto w-full" />
          </div>
          <Burst size={128} color={5} spin className="!absolute -bottom-10 -right-5"><Image src="/me/wave.svg" alt="" width={46} height={46} /></Burst>
        </div>
        <div>
          <h3 className="text-[clamp(30px,4.2vw,62px)] italic" data-reveal>{site.tagline}</h3>
          {site.about.map((p) => <p key={p.slice(0, 20)} className="mt-6 max-w-[62ch] text-[19px]" data-reveal>{p}</p>)}
          <dl className="mt-9 flex flex-wrap gap-4" data-reveal>
            {stats.map((s, i) => (
              <div key={s.label} className={`box bg-${[1, 5, 3][i]} flex min-w-[170px] flex-1 flex-col-reverse justify-end p-5`}>
                <dt className="mt-2 font-semibold leading-tight">{s.label}</dt><dd className="wide text-[44px] italic">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <Skills />
    </section>
  );
}
