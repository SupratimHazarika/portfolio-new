import { Icon } from '@/components/ui/icons';
import SectionHead from '@/components/ui/SectionHead';
import { levels, site } from '@/content/site';
import { fetchActivity, fetchRepos } from '@/lib/github';
import { fetchSolved } from '@/lib/leetcode';
import GithubRadial from './GithubRadial';
import HeapDemo from './HeapDemo';

const date = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const lld = [
  { name: 'Parking lot', href: `${site.links.github}/parking-lot-lld`, text: 'Spots, vehicles and allocation, with a min-heap handing out the nearest free spot.', color: 3 },
  { name: 'BookMyShow', href: `${site.links.github}/book-my-show-lld`, text: 'Ticket booking with seat locks, so two people can’t pay for the same seat.', color: 2 },
];

export default async function OpenSource() {
  const l = levels[3];
  const [activity, { repos, live }, solved] = await Promise.all([fetchActivity(), fetchRepos(), fetchSolved()]);
  return (
    <section id="open-source" className="section">
      <div className="shell">
        <SectionHead n={l.n} color={l.color} kicker={l.kicker} title={l.title} intro={l.intro} />
        <div className="mt-10"><GithubRadial initial={activity} /></div>

        <h3 className="mt-24 text-[clamp(32px,5vw,72px)] italic" data-reveal>Design & data structures</h3>
        <p className="sec-intro !mt-4" data-reveal>I practise by building the classic design problems properly, in TypeScript, starting from the domain model.</p>
        <div className="split mt-9">
          <HeapDemo />
          <div className="grid gap-6">
            {lld.map((x) => (
              <a key={x.name} href={x.href} target="_blank" rel="noopener noreferrer" className={`box pcard bg-${x.color} justify-between p-7`}>
                <span className="mono flex justify-between">Low-level design <Icon name="arrow" /></span>
                <span><span className="wide mt-8 block text-[clamp(28px,3vw,46px)] italic leading-none">{x.name}</span><span className="mt-3 block max-w-[42ch] text-lg leading-snug">{x.text}</span></span>
              </a>
            ))}
            {site.leetcodeUrl && <a href={site.leetcodeUrl} target="_blank" rel="noopener noreferrer" className="box pcard bg-5 justify-between p-7">
                <span className="mono flex justify-between">Data structures & algorithms <Icon name="arrow" /></span>
                <span><span className="wide mt-8 block text-[clamp(28px,3vw,46px)] italic leading-none">{solved ? `${solved.all} solved` : 'LeetCode'}</span><span className="mt-3 block max-w-[42ch] text-lg leading-snug">{solved ? `On LeetCode: ${solved.easy} easy, ${solved.medium} medium and ${solved.hard} hard.` : 'My problem-solving practice. See what I’ve solved on my profile.'}</span></span>
              </a>}
          </div>
        </div>

        <h3 className="mt-24 text-[clamp(32px,5vw,72px)] italic" data-reveal>Latest repositories</h3>
        <p className="mono mt-4 text-mute">{live ? 'Updated from GitHub' : 'Saved list, December 2026'}</p>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {repos.map((r) => (
            <li key={r.name} className="flex">
              <a href={r.url} target="_blank" rel="noopener noreferrer" className="box pcard w-full p-5">
                <strong className="wide break-words text-lg leading-tight">{r.name}</strong>
                {r.description && <span className="mt-2 text-[15.5px] leading-snug text-mute">{r.description}</span>}
                <span className="mono mt-auto flex justify-between gap-3 pt-5"><span>{r.language}</span><span>{date(r.pushed)}</span></span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
