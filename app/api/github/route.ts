import { fetchActivity } from '@/lib/github';

export async function GET() {
  return Response.json(await fetchActivity(), {
    headers: { 'Cache-Control': 'public, s-maxage=21600, stale-while-revalidate=86400' },
  });
}
