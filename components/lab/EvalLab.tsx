'use client';
import { useState } from 'react';
import Tabs from '@/components/ui/Tabs';
import { bleu, rouge, tokenize } from '@/lib/metrics';
import { award } from '@/lib/store';

const pct = (n: number) => n.toFixed(2);
const touch = (id: string) => award(`lab:${id}`, 15, 'Ran an evaluation');

function Meter({ label, value, color, note, empty }: { empty?: boolean; label: string; value: number; color: number; note?: string }) {
  return (
    <div>
      <div className="flex items-baseline justify-between"><strong className="wide">{label}</strong><span className="wide text-2xl italic">{empty ? '–' : pct(value)}</span></div>
      <div className="mt-1 h-5 overflow-hidden rounded-full border-[3px] border-line bg-paper"><div className={`h-full bg-${color}`} style={{ width: `${value * 100}%`, transition: 'width .5s var(--out)' }} /></div>
      {note && <p className="mt-1 text-[15px] text-mute">{note}</p>}
    </div>
  );
}

const cases = [
  { name: 'Close match', ref: 'Redis increased redirect throughput by about forty percent.', cand: 'Redis increased throughput for redirects by about forty percent.' },
  { name: 'Good paraphrase', ref: 'Redis increased redirect throughput by about forty percent.', cand: 'Adding a cache let the service handle far more lookups each second.' },
  { name: 'Fluent but wrong', ref: 'Redis increased redirect throughput by about forty percent.', cand: 'Redis decreased redirect throughput by about forty percent.' },
];

function Overlap() {
  const [c, setC] = useState(cases[0]);
  const b = bleu(c.cand, c.ref);
  const r = rouge(c.cand, c.ref);
  const refTokens = new Set(tokenize(c.ref));
  const verdict = c.name === 'Fluent but wrong' ? 'One word flips the meaning and the scores barely notice. Overlap is not truth.'
    : c.name === 'Good paraphrase' ? 'A correct answer in different words scores close to zero. This is the gap BERTScore and LLM judges try to close.'
    : c.name === 'Close match' ? 'Mostly the same words in the same order, so every metric is happy.' : 'Your own pair. Try changing word order, then changing a fact.';
  return (
    <div className="split">
      <div className="box grid content-start gap-4 p-6 sm:p-8">
        <div className="flex flex-wrap gap-2">{cases.map((x) => <button key={x.name} className="pill" aria-pressed={c.name === x.name} onClick={() => { setC(x); touch('bleu'); }}>{x.name}</button>)}</div>
        <label className="font-semibold">Reference answer<textarea className="field mt-1.5 font-normal" rows={2} value={c.ref} maxLength={400} onChange={(e) => { setC({ ...c, name: 'custom', ref: e.target.value }); touch('bleu'); }} /></label>
        <label className="font-semibold">Model answer<textarea className="field mt-1.5 font-normal" rows={2} value={c.cand} maxLength={400} onChange={(e) => { setC({ ...c, name: 'custom', cand: e.target.value }); touch('bleu'); }} /></label>
        <p className="flex flex-wrap gap-1.5" aria-label="Words in the model answer. Highlighted words also appear in the reference.">{tokenize(c.cand).map((t, i) => <span key={i} className={`hm px-2 ${refTokens.has(t) ? 'bg-4 font-bold' : 'bg-sand'}`}>{t}</span>)}</p>
        <p className="text-lg font-semibold" aria-live="polite">{verdict}</p>
      </div>
      <div className="box grid content-start gap-5 p-6 sm:p-8">
        <Meter label="BLEU-4" value={b.score} color={1} note={`Precision: how much of the answer is in the reference. Brevity penalty ${pct(b.brevity)}.`} />
        <Meter label="ROUGE-1" value={r.r1.f} color={2} note={`Single words. Precision ${pct(r.r1.p)}, recall ${pct(r.r1.r)}.`} />
        <Meter label="ROUGE-2" value={r.r2.f} color={3} note="Word pairs, so order starts to matter." />
        <Meter label="ROUGE-L" value={r.rL.f} color={4} note="Longest run of words in the same order, gaps allowed." />
        <p className="text-[15px] text-mute">Computed in your browser. BLEU uses add-one smoothing; ROUGE shows F1 without stemming.</p>
      </div>
    </div>
  );
}

// Hand-set similarities: the point is the matching step, not the numbers.
const bs = {
  cand: ['cache', 'made', 'lookups', 'quicker'], ref: ['Redis', 'sped', 'up', 'redirects'],
  sim: [[0.81, 0.3, 0.18, 0.42], [0.22, 0.58, 0.41, 0.2], [0.46, 0.28, 0.15, 0.77], [0.3, 0.84, 0.52, 0.31]],
};
function BertScore() {
  const [row, setRow] = useState(0);
  const p = bs.sim.reduce((a, r) => a + Math.max(...r), 0) / 4;
  const r = bs.ref.reduce((a, _, j) => a + Math.max(...bs.sim.map((x) => x[j])), 0) / 4;
  return (
    <div className="split">
      <div className="box p-6 sm:p-8">
        <p className="mono mb-4">Illustration with hand-set similarities</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[430px] border-separate text-center" style={{ borderSpacing: 6 }}>
            <thead><tr><td />{bs.ref.map((x) => <th key={x} scope="col" className="pb-1">{x}</th>)}</tr></thead>
            <tbody>{bs.cand.map((w, i) => {
              const m = Math.max(...bs.sim[i]);
              return <tr key={w}><th scope="row"><button className="pill w-full" aria-pressed={row === i} onClick={() => { setRow(i); touch('bert'); }}>{w}</button></th>{bs.sim[i].map((v, j) => <td key={j} className={`rounded-xl border-[3px] p-2.5 font-bold tabular-nums ${v === m ? 'bg-5' : ''}`} style={{ borderColor: row === i && v === m ? 'var(--line)' : 'transparent', background: v === m ? undefined : `color-mix(in srgb, var(--c3) ${Math.round(v * 60)}%, var(--card))` }}>{v.toFixed(2)}</td>)}</tr>;
            })}</tbody>
          </table>
        </div>
      </div>
      <div className="box p-6 sm:p-8">
        <h4 className="wide text-2xl">Match meaning, not spelling</h4>
        <p className="mt-3 text-lg" aria-live="polite">“{bs.cand[row]}” matches “{bs.ref[bs.sim[row].indexOf(Math.max(...bs.sim[row]))]}” best, though the words look nothing alike. BLEU and ROUGE would give this pair zero.</p>
        <p className="mt-4 text-mute">BERTScore embeds every token in context, pairs each one with its closest match on the other side, and averages. From the answer’s side that’s precision; from the reference’s side, recall.</p>
        <div className="mt-6 grid gap-4"><Meter label="Precision" value={p} color={3} /><Meter label="Recall" value={r} color={4} /><Meter label="F1" value={(2 * p * r) / (p + r)} color={5} /></div>
      </div>
    </div>
  );
}

const judge = {
  question: 'How does the URL shortener keep redirects fast?',
  context: 'Redirects read through Redis using cache-aside with a one-hour TTL. PostgreSQL stays the source of truth.',
  claims: [
    { t: 'Redirects check Redis first.', ok: true, why: 'Supported: “Redirects read through Redis.”' },
    { t: 'Cached entries last one hour.', ok: true, why: 'Supported: “a one-hour TTL.”' },
    { t: 'Redis is replicated across three regions.', ok: false, why: 'Nothing in the context mentions replication or regions. It sounds plausible, and that’s what makes it dangerous.' },
    { t: 'PostgreSQL remains the source of truth.', ok: true, why: 'Supported, almost word for word.' },
  ],
};
function Judge() {
  const [marks, setMarks] = useState<(boolean | null)[]>([null, null, null, null]);
  const done = marks.every((m) => m !== null);
  const right = marks.filter((m, i) => m === judge.claims[i].ok).length;
  const supported = marks.filter(Boolean).length;
  return (
    <div className="split">
      <div className="box p-6 sm:p-8">
        <h4 className="wide text-2xl">You’re the judge</h4>
        <p className="mt-3"><strong>Question:</strong> {judge.question}</p>
        <p className="mt-2 rounded-2xl bg-sand p-4"><strong>Context:</strong> {judge.context}</p>
        <p className="mt-5 font-semibold">The answer was split into claims. Does the context support each one?</p>
        <ul className="mt-3 grid gap-3">
          {judge.claims.map((c, i) => (
            <li key={c.t} className="rounded-2xl border-[3px] border-line p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-semibold">{c.t}</span>
                <span className="flex gap-2" role="group" aria-label={c.t}>{[true, false].map((v) => <button key={String(v)} className={`pill !min-h-[38px] !px-3.5 !py-1 ${marks[i] === v ? (v ? 'bg-4' : 'bg-2') : ''}`} aria-pressed={marks[i] === v} onClick={() => { setMarks(marks.map((m, j) => (j === i ? v : m))); touch('judge'); }}>{v ? 'Supported' : 'Made up'}</button>)}</span>
              </div>
              {marks[i] !== null && <p className="mt-2 text-[15px]">{marks[i] === c.ok ? 'Right. ' : 'Look again. '}{marks[i] === c.ok && c.why}</p>}
            </li>
          ))}
        </ul>
      </div>
      <div className="box grid content-start gap-5 p-6 sm:p-8">
        <Meter empty={!done} label="Faithfulness" value={done ? supported / 4 : 0} color={4} note={done ? `You marked ${supported} of 4 claims as supported. You agreed with the answer key on ${right} of 4.` : 'Judge all four claims to get a score.'} />
        <h4 className="wide text-xl">What an LLM judge gets</h4>
        <pre className="mono overflow-x-auto whitespace-pre-wrap rounded-2xl bg-sand p-5 !normal-case" style={{ fontSize: 13.5, lineHeight: 1.6 }}>{`Split the ANSWER into atomic claims.
For each claim, reply "supported" only if the
CONTEXT states it. Do not use outside knowledge.
Return JSON: [{claim, verdict, quote}]`}</pre>
        <p className="text-mute">Faithfulness asks whether the answer sticks to its context. Relevance asks whether it answers the question. You need both, and a set of human-labelled examples to check that the judge itself can be trusted.</p>
      </div>
    </div>
  );
}

// Which of ten ranked results are actually relevant
const rel = [1, 0, 1, 1, 0, 0, 1, 0, 0, 0];
function Retrieval() {
  const [items, setItems] = useState(rel);
  const [k, setK] = useState(5);
  const total = items.reduce((a, b) => a + b, 0);
  const hit = items.slice(0, k).reduce((a, b) => a + b, 0);
  const first = items.indexOf(1);
  return (
    <div className="split">
      <div className="box p-6 sm:p-8">
        <h4 className="wide text-2xl">Ten results, best first</h4>
        <p className="mt-2 text-mute">Tap a result to mark it relevant or not. Then move the cut-off.</p>
        <div className="mt-5 grid grid-cols-5 gap-2.5">
          {items.map((v, i) => <button key={i} aria-pressed={!!v} aria-label={`Result ${i + 1}, ${v ? 'relevant' : 'not relevant'}`} onClick={() => { setItems(items.map((x, j) => (j === i ? 1 - x : x))); touch('retrieval'); }} className={`grid aspect-square place-items-center rounded-2xl border-[3px] border-line font-black transition-all ${v ? 'bg-4' : 'bg-paper'}`} style={{ opacity: i < k ? 1 : 0.35 }}>{i + 1}</button>)}
        </div>
        <label className="mt-6 block font-semibold">Cut-off: top {k}<input className="range mt-1" type="range" min={1} max={10} value={k} onChange={(e) => { setK(Number(e.target.value)); touch('retrieval'); }} /></label>
      </div>
      <div className="box grid content-start gap-5 p-6 sm:p-8">
        <Meter label={`Precision@${k}`} value={hit / k} color={1} note={`${hit} of the ${k} retrieved are relevant. Low precision feeds the model noise.`} />
        <Meter label={`Recall@${k}`} value={total ? hit / total : 0} color={3} note={`${hit} of ${total} relevant chunks were found. What isn’t retrieved can’t be in the answer.`} />
        <Meter label="Reciprocal rank" value={first < 0 ? 0 : 1 / (first + 1)} color={5} note={first < 0 ? 'No relevant result at all.' : `The first relevant result is at position ${first + 1}.`} />
      </div>
    </div>
  );
}

export default function EvalLab() {
  return <Tabs label="Evaluation methods" tabs={[
    { id: 'overlap', label: 'BLEU & ROUGE', color: 5, body: <Overlap /> },
    { id: 'bert', label: 'BERTScore', color: 3, body: <BertScore /> },
    { id: 'judge', label: 'LLM as a judge', color: 4, body: <Judge /> },
    { id: 'retrieval', label: 'Retrieval quality', color: 2, body: <Retrieval /> },
  ]} />;
}
