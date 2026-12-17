'use client';
import Image from 'next/image';
import { useEffect, useRef } from 'react';
import type { Project } from '@/content/projects';
import Art from './Art';

/** Tinted to the palette. A round lens follows the pointer and shows the original. */
export default function Cover({ project, priority, sizes = '(min-width: 900px) 46vw, 94vw' }: { project: Project; priority?: boolean; sizes?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // On cards, a full-size link sits above the cover, so listen on the card itself.
    const host = el.closest<HTMLElement>('.pcard') ?? el;
    const leave = () => el.classList.remove('lit');
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const b = el.getBoundingClientRect();
      if (e.clientY > b.bottom) return leave();
      el.style.setProperty('--mx', `${e.clientX - b.left}px`);
      el.style.setProperty('--my', `${e.clientY - b.top}px`);
      el.classList.add('lit');
    };
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerleave', leave);
    return () => { host.removeEventListener('pointermove', move); host.removeEventListener('pointerleave', leave); };
  }, []);
  const img = project.image;
  return (
    <div className="cover" ref={ref}>
      {img ? (
        <>
          <Image className="tint" src={img.src} alt={img.alt} width={img.width} height={img.height} sizes={sizes} priority={priority} />
          <div className="lens" aria-hidden="true"><Image src={img.src} alt="" width={img.width} height={img.height} sizes={sizes} /></div>
        </>
      ) : project.art ? (
        <><Art name={project.art} /><div className="lens" aria-hidden="true"><div className="alt-colors absolute inset-0"><Art name={project.art} /></div></div></>
      ) : null}
    </div>
  );
}
