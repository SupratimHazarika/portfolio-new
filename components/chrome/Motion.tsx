'use client';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { useReducedMotion } from '@/lib/hooks';

/**
 * All scroll animation lives here. GSAP and Lenis load after the page is usable,
 * and nothing is hidden until they have, so content never depends on them.
 */
export default function Motion() {
  const pathname = usePathname();
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    let cancelled = false;
    let cleanup = () => {};
    (async () => {
      const [{ gsap }, { ScrollTrigger }, { default: Lenis }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('lenis')]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);

      const lenis = new Lenis({ lerp: 0.12, anchors: { offset: -20 } });
      lenis.on('scroll', ScrollTrigger.update);
      const tick = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      const below = (el: Element) => el.getBoundingClientRect().top > innerHeight * 0.9;
      const ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>('[data-chars]').filter(below).forEach((el) => {
          gsap.from(el.querySelectorAll('.ch'), {
            yPercent: 90, rotation: 12, opacity: 0, stagger: 0.03, duration: 0.9, ease: 'back.out(1.7)',
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          });
        });
        gsap.utils.toArray<HTMLElement>('[data-reveal]').filter(below).forEach((el) => {
          gsap.from(el, { y: 60, opacity: 0, duration: 0.8, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
        });
        gsap.utils.toArray<SVGElement>('[data-spin]').forEach((el) => {
          gsap.to(el, { rotation: 300, transformOrigin: '50% 50%', ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
        });
      });
      // Late content (images, client data) changes the page height.
      const ro = new ResizeObserver(() => ScrollTrigger.refresh());
      ro.observe(document.body);

      cleanup = () => {
        ro.disconnect();
        ctx.revert();
        gsap.ticker.remove(tick);
        lenis.destroy();
      };
    })().catch((e) => console.warn('Scroll animation unavailable', e));
    return () => { cancelled = true; cleanup(); };
  }, [pathname, reduced]);

  return null;
}
