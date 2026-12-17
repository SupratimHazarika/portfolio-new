'use client';
import { Fragment, useState } from 'react';
import type { FlowNode } from '@/content/projects';
import { award } from '@/lib/store';

export default function Flow({ nodes, title, id }: { nodes: FlowNode[]; title: string; id: string }) {
  const [at, setAt] = useState(0);
  const go = (i: number) => { setAt(i); award(`flow:${id}`, 10, 'Explored an architecture'); };
  const node = nodes[at];
  return (
    <div className="box p-5 sm:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-2xl sm:text-3xl">{title}</h3>
        <div className="flex gap-2">
          <button className="pill" onClick={() => go(at - 1)} disabled={at === 0} style={{ opacity: at === 0 ? 0.4 : 1 }}>Back</button>
          <button className="pill bg-4" onClick={() => go(at === nodes.length - 1 ? 0 : at + 1)}>{at === nodes.length - 1 ? 'Start again' : 'Next step'}</button>
        </div>
      </div>
      <div className="flow" role="group" aria-label={`${title}: steps`}>
        {nodes.map((n, i) => (
          <Fragment key={n.id}>
            {i > 0 && <span className={`wire ${i <= at ? 'done' : ''}`} aria-hidden="true" />}
            <button aria-pressed={i === at} onClick={() => go(i)} className={i === at ? `bg-${(i % 5) + 1}` : ''}>{n.label}</button>
          </Fragment>
        ))}
      </div>
      <p className="mt-7 max-w-3xl text-lg" aria-live="polite" style={{ minHeight: '3.2em' }}><strong>{node.label}.</strong> {node.detail}</p>
    </div>
  );
}
