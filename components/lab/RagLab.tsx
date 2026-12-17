'use client';
import { useMemo, useState } from 'react';
import { demoDocument } from '@/lib/corpus';
import { chunkWords, rank, tokenize } from '@/lib/metrics';
import { award } from '@/lib/store';
import Slider from './Slider';

const examples = ['What did you build at Jio?', 'How are duplicate vectors avoided?', 'Why use macro F1 instead of accuracy?', 'How much faster did Redis make it?'];

export default function RagLab() {
  const [size, setSize] = useState(60);
  const [over, setOver] = useState(15);
  const [k, setK] = useState(3);
  const [q, setQ] = useState(examples[1]);
  const [open, setOpen] = useState<number | null>(null);
  const touch = () => award('lab:rag', 15, 'Tuned a retriever');
  const overlap = Math.min(over, size - 5);

  const chunks = useMemo(() => chunkWords(demoDocument, size, overlap), [size, overlap]);
  const ranked = useMemo(() => rank(q, chunks.map((c) => c.text)), [q, chunks]);
  const hits = ranked.slice(0, k).filter((r) => r.score > 0);
  const order = new Map(hits.map((h, i) => [h.index, i]));
  const best = ranked[0]?.score || 1;
  const words = new Set(tokenize(q));
  const shown = open !== null && open < chunks.length ? open : hits[0]?.index;
  const contextWords = hits.reduce((n, h) => n + chunks[h.index].end - chunks[h.index].start, 0);

  return (
    <div className="split">
      <div className="box p-6 sm:p-8">
        <h4 className="wide text-2xl">1. Cut and search</h4>
        <p className="mt-2 text-mute">This is text from this site, chunked and searched live. Small chunks are precise but lose context; big ones do the opposite.</p>
        <div className="mt-6 grid gap-5">
          <Slider label="Chunk size" value={size} min={20} max={160} step={5} show={`${size} words`} onChange={(n) => { setSize(n); setOpen(null); touch(); }} />
          <Slider label="Overlap" value={overlap} min={0} max={50} step={5} show={`${overlap} words`} onChange={(n) => { setOver(n); setOpen(null); touch(); }} />
          <Slider label="Chunks to retrieve (top-k)" value={k} min={1} max={6} onChange={(n) => { setK(n); touch(); }} />
          <label className="block font-semibold">Question<input className="field mt-1.5 font-normal" value={q} maxLength={200} onChange={(e) => { setQ(e.target.value); setOpen(null); touch(); }} /></label>
          <div className="flex flex-wrap gap-2">{examples.map((x) => <button key={x} className="tag !min-h-[36px]" onClick={() => { setQ(x); setOpen(null); touch(); }}>{x}</button>)}</div>
        </div>
        <div className="mt-7 flex flex-wrap gap-[6px]" role="group" aria-label={`${chunks.length} chunks, ${hits.length} retrieved`}>
          {chunks.map((c, i) => {
            const r = order.get(i);
            const heat = (ranked.find((x) => x.index === i)?.score ?? 0) / best;
            return (
              <button key={i} onClick={() => setOpen(i)} aria-label={`Chunk ${i + 1}${r !== undefined ? `, ranked ${r + 1}` : ''}`} aria-pressed={shown === i}
                className={`grid h-9 w-9 place-items-center rounded-[10px] border-[3px] border-line text-sm font-black transition-transform hover:-translate-y-1 ${r !== undefined ? 'bg-4' : ''}`}
                style={{ background: r === undefined ? `color-mix(in srgb, var(--c3) ${Math.round(heat * 60)}%, var(--paper))` : undefined, outline: shown === i ? '3px solid var(--ink)' : undefined, outlineOffset: 2 }}>{r !== undefined ? r + 1 : ''}</button>
            );
          })}
        </div>
        <p className="mono mt-3 text-mute">{chunks.length} chunks · numbers show the rank</p>
      </div>
      <div className="box flex flex-col p-6 sm:p-8">
        <h4 className="wide text-2xl">2. Build the prompt</h4>
        {shown !== undefined ? (
          <div className="mt-4 rounded-2xl border-[3px] border-line p-4">
            <p className="mono mb-2 text-mute">Chunk {shown + 1} · similarity {(ranked.find((r) => r.index === shown)?.score ?? 0).toFixed(2)}</p>
            <p className="max-h-[190px] overflow-y-auto" data-lenis-prevent tabIndex={0}>{chunks[shown].text.split(/(\s+)/).map((w, i) => words.has(tokenize(w)[0] ?? '') && w.trim().length > 3 ? <mark key={i} className="bg-5">{w}</mark> : w)}</p>
          </div>
        ) : <p className="mt-4 rounded-2xl border-[3px] border-line p-4">Nothing matches that question. A good assistant should say “I don’t know” here.</p>}
        <pre className="mono mt-5 flex-1 overflow-x-auto whitespace-pre-wrap rounded-2xl bg-sand p-5 !normal-case" style={{ fontSize: 13.5, lineHeight: 1.6 }}>{`System: Answer ONLY using the provided context.
If the answer is not in the context, say you don't know.

Context:
${hits.map((h, i) => `[${i + 1}] ${chunks[h.index].text.split(' ').slice(0, 11).join(' ')}…`).join('\n') || '(empty)'}

Question: ${q}`}</pre>
        <p className="mt-4 text-mute">{contextWords} words of context reach the model. This demo ranks with TF-IDF so it can run in your browser. The real service uses MiniLM embeddings and Qdrant, which match meaning as well as words.</p>
      </div>
    </div>
  );
}
