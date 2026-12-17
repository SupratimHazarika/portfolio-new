'use client';
import { Icon } from '@/components/ui/icons';
import { actions, useApp } from '@/lib/store';

/** Click a colour to lock it, then shuffle the rest. */
export default function Swatches() {
  const { locks } = useApp();
  return (
    <div className="swatches" role="group" aria-label="Palette. Lock the colours you want to keep when shuffling.">
      {locks.map((locked, i) => (
        <button key={i} className={`bg-${i + 1}`} aria-pressed={locked} aria-label={`Lock colour ${i + 1}`} title={locked ? 'Unlock this colour' : 'Keep this colour when shuffling'} onClick={() => actions.toggleLock(i)}>
          {locked && <Icon name="lock" size={15} />}
        </button>
      ))}
    </div>
  );
}
