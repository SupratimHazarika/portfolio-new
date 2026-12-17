import { Fragment } from 'react';
import Burst from './Burst';

export default function SectionHead({ n, color, kicker, title, intro }: { n: string; color: number; kicker: string; title: string; intro?: string }) {
  return (
    <header>
      <div className="flex items-center gap-4">
        <Burst size={72} color={color} spin>{n}</Burst>
        <p className="mono">Level {n} · {kicker}</p>
      </div>
      <h2 className="sec-title" data-chars>
        <span className="sr-only">{title}</span>
        <span aria-hidden="true">{title.split(' ').map((word) => <Fragment key={word}><span className="word">{[...word].map((ch, i) => <span className="ch" key={i}>{ch}</span>)}</span>{' '}</Fragment>)}</span>
      </h2>
      {intro && <p className="sec-intro" data-reveal>{intro}</p>}
    </header>
  );
}
