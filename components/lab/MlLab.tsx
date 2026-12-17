'use client';
import { useMemo, useState, type MouseEvent } from 'react';
import Tabs from '@/components/ui/Tabs';
import { award } from '@/lib/store';
import Slider from './Slider';

const touch = (id: string) => award(`lab:${id}`, 15, 'Ran an ML demo');
const Stat = ({ v, l, c }: { v: string; l: string; c: number }) => <div className={`rounded-2xl border-[3px] border-line bg-${c} p-4`}><div className="wide text-3xl italic">{v}</div><div className="mt-1 font-semibold leading-tight">{l}</div></div>;

/** 200 synthetic machines, 12 of which fail. */
const machines = (() => {
  let s = 11;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const gauss = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * Math.PI * rnd());
  return Array.from({ length: 200 }, (_, i) => {
    const fail = i < 12;
    return { fail, score: Math.min(0.98, Math.max(0.02, (fail ? 0.64 : 0.28) + gauss() * (fail ? 0.16 : 0.13))), y: rnd() };
  });
})();
function Classify() {
  const [t, setT] = useState(0.5);
  const tp = machines.filter((m) => m.fail && m.score >= t).length;
  const fp = machines.filter((m) => !m.fail && m.score >= t).length;
  const fn = 12 - tp;
  const p = tp + fp ? tp / (tp + fp) : 0;
  const r = tp / 12;
  const f1 = p + r ? (2 * p * r) / (p + r) : 0;
  return (
    <div className="split">
      <div className="box p-6 sm:p-8">
        <h4 className="wide text-2xl">200 machines, 12 will fail</h4>
        <svg viewBox="0 0 500 250" className="mt-4 block w-full" role="img" aria-label={`Threshold ${t.toFixed(2)}: ${tp} failures caught, ${fn} missed, ${fp} false alarms`}>
          <rect x={t * 500} y="0" width={500 - t * 500} height="250" fill="var(--c5)" opacity=".45" />
          {[...machines].reverse().map((m, i) => <circle key={i} cx={m.score * 500} cy={14 + m.y * 222} r={m.fail ? 9 : 5.5} fill={m.fail ? 'var(--c2)' : 'var(--c3)'} stroke="var(--line)" strokeWidth="2.5" opacity={m.fail ? 1 : 0.75} />)}
          <path d={`M${t * 500} 0V250`} stroke="var(--line)" strokeWidth="5" />
        </svg>
        <p className="mono mt-2 text-mute">Synthetic data · large dots fail · score rises to the right</p>
        <div className="mt-4"><Slider label="Alarm threshold" value={t} min={0.05} max={0.95} step={0.01} show={t.toFixed(2)} onChange={(n) => { setT(n); touch('classify'); }} /></div>
      </div>
      <div className="box content-start p-6 sm:p-8">
        <div className="grid grid-cols-2 gap-3.5"><Stat v={((200 - fp - fn) / 200).toFixed(2)} l="Accuracy" c={1} /><Stat v={f1.toFixed(2)} l="F1" c={4} /><Stat v={p.toFixed(2)} l="Precision" c={3} /><Stat v={r.toFixed(2)} l="Recall" c={5} /></div>
        <p className="mt-6 text-lg" aria-live="polite">{fn} {fn === 1 ? 'failure' : 'failures'} missed, {fp} false {fp === 1 ? 'alarm' : 'alarms'}.</p>
        <p className="mt-3 text-mute">Push the threshold all the way right. Accuracy stays around 0.94 while every failure slips through. That’s why I chose the predictive maintenance model by macro F1.</p>
      </div>
    </div>
  );
}

const start = [[60, 190], [130, 170], [190, 120], [260, 135], [340, 80], [430, 60]];
function Regress() {
  const [pts, setPts] = useState(start);
  const fit = useMemo(() => {
    const n = pts.length;
    const mx = pts.reduce((a, p) => a + p[0], 0) / n;
    const my = pts.reduce((a, p) => a + p[1], 0) / n;
    const sxx = pts.reduce((a, p) => a + (p[0] - mx) ** 2, 0);
    const m = sxx ? pts.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0) / sxx : 0;
    const b = my - m * mx;
    const res = pts.reduce((a, p) => a + (p[1] - m * p[0] - b) ** 2, 0);
    const tot = pts.reduce((a, p) => a + (p[1] - my) ** 2, 0);
    return { m, b, r2: tot ? 1 - res / tot : 1, rmse: Math.sqrt(res / n) };
  }, [pts]);
  const add = (e: MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setPts([...pts, [((e.clientX - r.left) / r.width) * 500, ((e.clientY - r.top) / r.height) * 250]].slice(-40));
    touch('regress');
  };
  const outlier = () => { setPts([...pts, [460, 236]].slice(-40)); touch('regress'); };
  return (
    <div className="split">
      <div className="box p-6 sm:p-8">
        <h4 className="wide text-2xl">Click to add a point</h4>
        <svg viewBox="0 0 500 250" onClick={add} className="mt-4 block w-full cursor-crosshair rounded-2xl border-[3px] border-line bg-paper" role="img" aria-label={`${pts.length} points with a fitted line, R squared ${fit.r2.toFixed(2)}`}>
          {pts.map((p, i) => <path key={`l${i}`} d={`M${p[0]} ${p[1]}V${fit.m * p[0] + fit.b}`} stroke="var(--c2)" strokeWidth="4" />)}
          <path d={`M0 ${fit.b}L500 ${fit.m * 500 + fit.b}`} stroke="var(--line)" strokeWidth="6" />
          {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="9" fill="var(--c4)" stroke="var(--line)" strokeWidth="3.5" />)}
        </svg>
        <div className="mt-5 flex flex-wrap gap-2.5"><button className="pill bg-5" onClick={outlier}>Add an outlier</button><button className="pill" onClick={() => setPts(start)}>Reset</button></div>
      </div>
      <div className="box p-6 sm:p-8">
        <div className="grid grid-cols-2 gap-3.5"><Stat v={fit.r2.toFixed(2)} l="R², variance explained" c={4} /><Stat v={fit.rmse.toFixed(1)} l="RMSE, typical miss" c={2} /></div>
        <p className="mt-6 text-lg">The line minimises the squared length of the coloured bars.</p>
        <p className="mt-3 text-mute">Squaring makes far-away points count the most, so one outlier can drag the whole line. Look at the residuals before trusting the score.</p>
      </div>
    </div>
  );
}

const models = [['Logistic Regression', 0.5312], ['LightGBM', 0.7296], ['Random Forest', 0.7355], ['XGBoost', 0.7481], ['XGBoost, tuned', 0.7573]] as const;
function Ensembles() {
  const [sel, setSel] = useState(4);
  const notes = ['One linear boundary per class. A useful baseline that shows how nonlinear the problem is.', 'Boosted trees that grow leaf by leaf. Fast, and close to the leaders here.', 'Many trees on random samples, voting. Averaging cancels out individual mistakes.', 'Each tree corrects the errors of the ones before it.', 'The same model after 30 Optuna trials. A gain of 0.009: tuning helped far less than choosing the right model family.'];
  return (
    <div className="split">
      <div className="box p-6 sm:p-8">
        <h4 className="wide text-2xl">One weak model or many?</h4>
        <p className="mono mb-5 mt-2 text-mute">Macro F1 · my predictive maintenance project</p>
        <div className="grid gap-3">
          {models.map(([n, v], i) => (
            <button key={n} className="relative flex h-[54px] items-center justify-between overflow-hidden rounded-2xl border-[3px] border-line bg-paper px-4 text-left font-bold" aria-pressed={sel === i} onClick={() => { setSel(i); touch('ensemble'); }} style={{ boxShadow: sel === i ? '4px 5px 0 var(--line)' : undefined }}>
              <span className="absolute inset-y-0 left-0" style={{ width: `${v * 100}%`, background: sel === i ? 'var(--c4)' : 'var(--sand)' }} />
              <span className="relative" style={{ color: sel === i ? 'var(--on4)' : undefined }}>{n}</span><span className="relative tabular-nums">{v.toFixed(3)}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="box p-6 sm:p-8"><h4 className="wide text-2xl">{models[sel][0]}</h4><p className="mt-4 text-lg" aria-live="polite">{notes[sel]}</p><p className="mt-5 text-mute">Macro F1 averages the score of every failure type equally, so the rare ones count as much as “no failure”.</p></div>
    </div>
  );
}

function Lora() {
  const [d, setD] = useState(4096);
  const [r, setR] = useState(8);
  const full = d * d;
  const low = 2 * d * r;
  const fmt = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : `${Math.round(n / 1e3)}K`);
  const w = 8 + (Math.log2(r) / 6) * 34;
  return (
    <div className="split">
      <div className="box p-6 sm:p-8">
        <h4 className="wide text-2xl">Train two thin matrices, not one big one</h4>
        <svg viewBox="0 0 500 210" className="mt-5 block w-full" role="img" aria-label={`A frozen ${d} by ${d} matrix plus two trainable matrices of rank ${r}`}>
          <g stroke="var(--line)" strokeWidth="4.500" strokeLinejoin="round">
            <rect x="12" y="20" width="160" height="160" rx="10" fill="var(--c3)" />{[1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${12 + i * 26.6} 20v160M12 ${20 + i * 26.6}h160`} strokeWidth="1.500" />)}
            <rect x="262" y="20" width={w} height="160" rx="8" fill="var(--c2)" /><rect x={262 + w + 26} y={100 - w / 2} width="160" height={w} rx="8" fill="var(--c5)" />
          </g>
          <g fill="var(--ink)" fontWeight="800" fontSize="17" textAnchor="middle"><text x="92" y="203">W, frozen</text><text x="217" y="112" fontSize="44">+</text><text x={262 + w / 2} y="203">B</text><text x={262 + w + 106} y={100 + w / 2 + 24}>A</text></g>
        </svg>
        <div className="mt-5 grid gap-5"><Slider label="Rank r" value={Math.log2(r)} min={0} max={6} show={String(r)} onChange={(n) => { setR(2 ** n); touch('lora'); }} /><Slider label="Layer width d" value={Math.log2(d)} min={9} max={13} show={String(d)} onChange={(n) => { setD(2 ** n); touch('lora'); }} /></div>
      </div>
      <div className="box p-6 sm:p-8">
        <div className="grid grid-cols-2 gap-3.5"><Stat v={fmt(full)} l="weights in the full layer" c={3} /><Stat v={fmt(low)} l="weights LoRA trains" c={5} /></div>
        <p className="mt-6 text-lg" aria-live="polite">That’s {((low / full) * 100).toFixed(2)}% of the layer: 2 × {d} × {r} instead of {d} × {d}.</p>
        <p className="mt-3 text-mute">Fine-tuning updates every weight. PEFT methods such as LoRA freeze the model and learn a small correction, so one base model can carry many lightweight adapters.</p>
      </div>
    </div>
  );
}

const sent = ['The', 'machine', 'stopped', 'because', 'it', 'overheated'];
const att = [[.5, .3, .05, .05, .05, .05], [.2, .42, .18, .03, .05, .12], [.04, .46, .26, .1, .04, .1], [.03, .12, .33, .2, .06, .26], [.05, .66, .08, .04, .12, .05], [.02, .34, .14, .12, .22, .16]];
function Attention() {
  const [i, setI] = useState(4);
  const top = att[i].indexOf(Math.max(...att[i]));
  return (
    <div className="split">
      <div className="box p-6 sm:p-8">
        <p className="mono mb-4">Illustration with hand-set weights</p>
        <div className="grid gap-3">{sent.map((w, j) => (
          <button key={w} aria-pressed={i === j} onClick={() => { setI(j); touch('attention'); }} className="grid grid-cols-[130px_1fr_52px] items-center gap-4 text-left">
            <span className={`rounded-xl border-[3px] border-line px-3 py-2 font-bold ${i === j ? 'bg-2' : 'bg-paper'}`}>{w}</span>
            <span className="h-5 rounded-full bg-sand"><span className="block h-full rounded-full bg-4" style={{ width: `${att[i][j] * 100}%`, transition: 'width .4s var(--out)' }} /></span><span className="tabular-nums">{att[i][j].toFixed(2)}</span>
          </button>))}</div>
      </div>
      <div className="box p-6 sm:p-8">
        <h4 className="wide text-2xl">Where does “{sent[i]}” look?</h4>
        <p className="mt-4 text-lg" aria-live="polite">{i === 4 ? 'Mostly at “machine”. That’s how a transformer works out what “it” means.' : top === i ? 'Mostly at itself, with a little context from its neighbours.' : `Mostly at “${sent[top]}”.`}</p>
        <p className="mt-4 text-mute">Every token scores every other token, the scores become weights that add up to 1, and the token is rewritten as a weighted mix. Real models do this with many heads across many layers.</p>
      </div>
    </div>
  );
}

export default function MlLab() {
  return <Tabs label="Machine learning demos" tabs={[
    { id: 'classify', label: 'Classification', color: 5, body: <Classify /> }, { id: 'regress', label: 'Regression', color: 4, body: <Regress /> },
    { id: 'ensembles', label: 'Ensembles', color: 3, body: <Ensembles /> }, { id: 'lora', label: 'LoRA & PEFT', color: 2, body: <Lora /> }, { id: 'attention', label: 'Transformers', color: 1, body: <Attention /> },
  ]} />;
}
