import { site } from '@/content/site';

export interface Solved { all: number; easy: number; medium: number; hard: number }

/** LeetCode has no official API, so a failure here is expected sometimes: the card then shows no numbers. */
export async function fetchSolved(): Promise<Solved | null> {
  const user = site.leetcodeUrl?.match(/\/u\/([^/]+)/)?.[1];
  if (!user) return null;
  try {
    const res = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Referer: 'https://leetcode.com' },
      body: JSON.stringify({ query: 'query($u: String!) { matchedUser(username: $u) { submitStatsGlobal { acSubmissionNum { difficulty count } } } }', variables: { u: user } }),
      signal: AbortSignal.timeout(6000),
      next: { revalidate: 21600 },
    });
    if (!res.ok) throw new Error(`LeetCode ${res.status}`);
    const json = (await res.json()) as { data?: { matchedUser?: { submitStatsGlobal: { acSubmissionNum: { difficulty: string; count: number }[] } } } };
    const rows = json.data?.matchedUser?.submitStatsGlobal.acSubmissionNum;
    const n = (d: string) => rows?.find((r) => r.difficulty === d)?.count ?? 0;
    return n('All') ? { all: n('All'), easy: n('Easy'), medium: n('Medium'), hard: n('Hard') } : null;
  } catch (e) {
    console.error('LeetCode stats unavailable:', e);
    return null;
  }
}
