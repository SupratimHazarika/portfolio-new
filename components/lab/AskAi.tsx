'use client';
import { useEffect, useRef, useState } from 'react';
import Burst from '@/components/ui/Burst';
import { passages } from '@/lib/corpus';
import { rank } from '@/lib/metrics';
import { award } from '@/lib/store';

interface Msg { id: number; from: 'you' | 'ai'; text: string; sources?: string[]; offline?: boolean }
const suggestions = ['Are you more frontend or fullstack?', 'What’s your Applied AI focus?', 'Tell me about your URL shortener performance work', 'What did you build at Jio?'];

/** Without the RAG service, show the site's own best-matching passages instead of pretending to be an LLM. */
function searchSite(q: string): Omit<Msg, 'id'> {
  const hits = rank(q, passages.map((p) => `${p.text} ${p.keys}`)).filter((r) => r.score > 0.04).slice(0, 2);
  if (!hits.length) return { from: 'ai', offline: true, text: 'I couldn’t find anything about that on this site. Try asking about a project, a job or a skill.' };
  return { from: 'ai', offline: true, text: hits.map((h) => { const t = passages[h.index].text; return t.length > 330 ? `${t.slice(0, t.lastIndexOf(' ', 330))}…` : t; }).join('\n\n'), sources: [...new Set(hits.map((h) => passages[h.index].source))] };
}

export default function AskAi() {
  const [online, setOnline] = useState<boolean | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);

  // Only wake the service when someone gets near it.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctl = new AbortController();
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      fetch('/api/health', { signal: ctl.signal }).then((r) => r.json()).then((d: { status?: string }) => setOnline(d.status === 'ok')).catch(() => { if (!ctl.signal.aborted) setOnline(false); });
    }, { rootMargin: '600px' });
    io.observe(el);
    return () => { io.disconnect(); ctl.abort(); };
  }, []);
  useEffect(() => { const l = log.current; if (l) l.scrollTop = l.scrollHeight; }, [msgs, busy]);

  const push = (m: Omit<Msg, 'id'>) => setMsgs((prev) => [...prev, { ...m, id: nextId.current++ }]);

  async function ask(text: string) {
    const question = text.trim();
    if (!question || busy) return;
    setQ('');
    push({ from: 'you', text: question });
    award('ask', 20, 'Asked a question');
    if (online === false) { push(searchSite(question)); return; }
    setBusy(true);
    try {
      const res = await fetch('/api/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question }) });
      const data = (await res.json()) as { answer?: string; sources?: string[] };
      if (!res.ok || !data.answer) throw new Error('No answer');
      setOnline(true);
      push({ from: 'ai', text: data.answer, sources: [...new Set(data.sources)] });
    } catch {
      setOnline(false);
      push(searchSite(question));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div id="ask-ai" ref={root} className="box bg-2 overflow-hidden p-5 sm:p-9">
      <div className="grid gap-8 lg:grid-cols-[.8fr_1.2fr]">
        <div>
          <Burst size={92} color={5} spin>AI</Burst>
          <h3 className="mt-6 text-[clamp(34px,4.6vw,68px)] italic">Ask AI about me</h3>
          <p className="mt-5 max-w-[40ch] text-xl leading-snug">Skip the scrolling. Ask about my experience, skills or projects and get an answer with its sources.</p>
          <p className="pill mono mt-6" role="status"><span className={`h-3 w-3 rounded-full border-2 border-line ${online ? 'bg-4' : 'bg-5'}`} />{online === null ? 'Checking the service' : online ? 'RAG service online' : 'Offline: searching this site'}</p>
        </div>
        <div className="box flex flex-col p-4 text-ink sm:p-6" style={{ borderColor: 'var(--black)' }}>
          <div ref={log} className="flex h-[340px] flex-col gap-3 overflow-y-auto pr-1" role="log" aria-label="Conversation" tabIndex={0} data-lenis-prevent>
            {!msgs.length && <div className="m-auto grid justify-items-center gap-2.5 text-center"><p className="mb-1 font-semibold">Start with one of these</p>{suggestions.map((s) => <button key={s} className="pill !h-auto !whitespace-normal" onClick={() => ask(s)}>{s}</button>)}</div>}
            {msgs.map((m) => (
              <div key={m.id} className={`msg ${m.from === 'you' ? 'bg-1 ml-auto' : 'bg-paper mr-auto'}`}>
                {m.offline && <p className="mono mb-2 text-mute">From this site, not AI-written</p>}{m.text}
                {m.sources && m.sources.length > 0 && <p className="mono mt-3 border-t-2 border-sand pt-2 text-mute">Sources: {m.sources.join(' · ')}</p>}
              </div>
            ))}
            {busy && <p className="msg mr-auto bg-paper"><span className="blink">Thinking… the first answer can take up to a minute while the service wakes up.</span></p>}
          </div>
          <form className="mt-4 flex gap-2.5" onSubmit={(e) => { e.preventDefault(); void ask(q); }}>
            <label className="sr-only" htmlFor="ask-q">Your question</label>
            <input id="ask-q" className="field" value={q} onChange={(e) => setQ(e.target.value)} maxLength={500} placeholder="Ask anything about my work" autoComplete="off" />
            <button className="pill bg-4 font-bold" disabled={busy || !q.trim()}>Ask</button>
          </form>
          <p className="mt-2 text-[15px] text-mute">The conversation stays in this tab.</p>
        </div>
      </div>
    </div>
  );
}
