'use client';
import { useId, useRef, useState, type ReactNode } from 'react';

export default function Tabs({ label, tabs, onChange }: { label: string; tabs: { id: string; label: string; color: number; body: ReactNode }[]; onChange?: (id: string) => void }) {
  const [at, setAt] = useState(0);
  const uid = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const go = (i: number, focus = false) => {
    const n = (i + tabs.length) % tabs.length;
    setAt(n);
    onChange?.(tabs[n].id);
    if (focus) refs.current[n]?.focus();
  };
  return (
    <div>
      <div role="tablist" aria-label={label} className="flex flex-wrap gap-2.5" onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(at + 1, true);
        else if (e.key === 'ArrowLeft') go(at - 1, true);
      }}>
        {tabs.map((t, i) => (
          <button key={t.id} ref={(el) => { refs.current[i] = el; }} role="tab" id={`${uid}-t${i}`} aria-controls={`${uid}-p`} aria-selected={i === at} tabIndex={i === at ? 0 : -1} className={`pill font-bold ${i === at ? `bg-${t.color}` : ''}`} onClick={() => go(i)}>{t.label}</button>
        ))}
      </div>
      <div role="tabpanel" id={`${uid}-p`} aria-labelledby={`${uid}-t${at}`} className="mt-6" key={tabs[at].id}>{tabs[at].body}</div>
    </div>
  );
}
