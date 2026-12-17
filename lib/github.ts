import { site } from '@/content/site';
import { repoNotes, repoSnapshot, type Repo } from '@/content/activity';

export const categories = ['Commits', 'Pull requests', 'Code reviews', 'Issues', 'New repositories'] as const;
/** [month][category] */
export type YearData = number[][];
export interface Activity { source: 'github' | 'sample'; years: Record<string, YearData> }

export const activityYears = () => {
  const now = new Date().getFullYear();
  return Array.from({ length: 5 }, (_, i) => now - 4 + i);
};

/** Deterministic made-up numbers. The UI always labels them as sample data. */
export function sampleActivity(): Activity {
  let seed = 78;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const years: Activity['years'] = {};
  const now = new Date();
  for (const y of activityYears()) {
    years[y] = Array.from({ length: 12 }, (_, m) => {
      if (y === now.getFullYear() && m > now.getMonth()) return [0, 0, 0, 0, 0];
      return [8 + rnd() * 40, rnd() * 7, rnd() * 5, rnd() * 5, rnd() * 1.6].map(Math.floor);
    });
  }
  return { source: 'sample', years };
}

type Collection = Record<'totalCommitContributions' | 'totalPullRequestContributions' | 'totalPullRequestReviewContributions' | 'totalIssueContributions' | 'totalRepositoryContributions', number>;

export async function fetchActivity(): Promise<Activity> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return sampleActivity();
  const now = Date.now();
  try {
    const entries = await Promise.all(activityYears().map(async (year) => {
      const months = Array.from({ length: 12 }, (_, m) => ({
        m, from: Date.UTC(year, m, 1), to: Date.UTC(year, m + 1, 1) - 1000,
      })).filter((x) => x.from <= now);
      const fields = months.map(({ m, from, to }) =>
        `m${m}: contributionsCollection(from: "${new Date(from).toISOString()}", to: "${new Date(to).toISOString()}") { totalCommitContributions totalPullRequestContributions totalPullRequestReviewContributions totalIssueContributions totalRepositoryContributions }`);
      const res = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: `query($login: String!) { user(login: $login) { ${fields.join(' ')} } }`, variables: { login: site.githubUser } }),
        signal: AbortSignal.timeout(12000),
        next: { revalidate: 21600 },
      });
      const json = (await res.json()) as { data?: { user?: Record<string, Collection> } };
      const user = json.data?.user;
      if (!res.ok || !user) throw new Error(`GitHub GraphQL ${res.status}`);
      const data: YearData = Array.from({ length: 12 }, (_, m) => {
        const c = user[`m${m}`];
        return c ? [c.totalCommitContributions, c.totalPullRequestContributions, c.totalPullRequestReviewContributions, c.totalIssueContributions, c.totalRepositoryContributions] : [0, 0, 0, 0, 0];
      });
      return [String(year), data] as const;
    }));
    return { source: 'github', years: Object.fromEntries(entries) };
  } catch (e) {
    console.error('GitHub activity failed, serving sample data:', e);
    return sampleActivity();
  }
}

export async function fetchRepos(): Promise<{ live: boolean; repos: Repo[] }> {
  try {
    const token = process.env.GITHUB_TOKEN;
    const res = await fetch(`https://api.github.com/users/${site.githubUser}/repos?sort=pushed&per_page=30`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      signal: AbortSignal.timeout(6000),
      next: { revalidate: 21600 },
    });
    if (!res.ok) throw new Error(`GitHub REST ${res.status}`);
    const data = (await res.json()) as { name: string; language: string | null; description: string | null; html_url: string; pushed_at: string; fork: boolean }[];
    const repos = data.filter((r) => !r.fork && r.language).slice(0, 8).map((r) => ({
      name: r.name, language: r.language, description: r.description ?? repoNotes[r.name] ?? null, url: r.html_url, pushed: r.pushed_at.slice(0, 10),
    }));
    if (!repos.length) throw new Error('No repositories returned');
    return { live: true, repos };
  } catch (e) {
    console.error('GitHub repos failed, serving snapshot:', e);
    return { live: false, repos: repoSnapshot };
  }
}
