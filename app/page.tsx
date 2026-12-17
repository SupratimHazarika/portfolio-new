import AppliedAi from '@/components/sections/AppliedAi';
import Contact from '@/components/sections/Contact';
import Experience from '@/components/sections/Experience';
import Hero from '@/components/sections/Hero';
import OpenSource from '@/components/sections/OpenSource';
import Projects from '@/components/sections/Projects';
import { site } from '@/content/site';

export const revalidate = 21600;

export default function Home() {
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'Person', name: site.name, jobTitle: 'Frontend & Applied AI Engineer', url: site.url,
    address: { '@type': 'PostalAddress', addressLocality: 'Bengaluru', addressCountry: 'IN' }, worksFor: { '@type': 'Organization', name: 'Reliance Jio' }, sameAs: Object.values(site.links),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Hero />
      <Experience />
      <Projects />
      <AppliedAi />
      <OpenSource />
      <Contact />
    </>
  );
}
