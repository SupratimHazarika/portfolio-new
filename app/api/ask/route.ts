import { NextRequest } from 'next/server';

const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(req: NextRequest) {
  const base = process.env.RAG_API_URL;
  if (!base) return fail('The AI service is not connected.', 503);

  let body: { question?: unknown };
  try {
    body = await req.json();
  } catch {
    return fail('Invalid JSON body', 400);
  }
  const question = typeof body?.question === 'string' ? body.question.trim() : '';
  if (!question) return fail('Question is required', 400);
  if (question.length > 500) return fail('Question must be 500 characters or fewer', 400);

  try {
    const res = await fetch(`${base.replace(/\/$/, '')}/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, top_k: 3 }),
      signal: AbortSignal.timeout(45000), // free-tier hosts can take a while to wake up
    });
    const data = (await res.json()) as { answer?: string; sources?: string[] };
    if (!res.ok || !data.answer) return fail('The AI service could not answer right now.', 502);
    return Response.json({ answer: data.answer, sources: data.sources ?? [] });
  } catch (error) {
    console.error('Error calling RAG API:', error);
    return fail('Could not reach the AI service.', 502);
  }
}
