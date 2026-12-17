'use client';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { hexToRgb } from '@/lib/palette';
import { getApp, useApp } from '@/lib/store';
import { useMounted, useReducedMotion } from '@/lib/hooks';
import { createCanvas2D } from './canvas2d';
import type { BackdropRenderer, FrameState } from './types';

type Kind = 'webgpu' | 'canvas' | 'still';

/**
 * Picks the best renderer the device can manage and steps down when it struggles:
 * WebGPU -> Canvas 2D -> one still frame. Behind all three sits a CSS background.
 */
export default function Backdrop({ warp, onKind }: { warp: RefObject<number>; onKind?: (k: Kind) => void }) {
  const { renderer: pref, palette } = useApp();
  const reduced = useReducedMotion();
  const mounted = useMounted();
  const [gpuFailed, setGpuFailed] = useState(false);
  const ref = useRef<HTMLCanvasElement>(null);
  const redraw = useRef<(() => void) | null>(null);

  const kind: Kind = reduced || pref === 'still' ? 'still'
    : pref === 'canvas' || gpuFailed || !mounted || !navigator.gpu ? 'canvas' : 'webgpu';

  useEffect(() => { onKind?.(kind); }, [kind, onKind]);
  useEffect(() => { redraw.current?.(); }, [palette]);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;

    let r: BackdropRenderer | null = null;
    let raf = 0;
    let stopped = false;
    let visible = true;
    let last = 0;
    let slow = 0;
    let frames = 0;
    let scale = 1;
    const coarse = matchMedia('(pointer: coarse)').matches;
    const maxDpr = kind === 'webgpu' ? (coarse ? 1.25 : 1.5) : coarse ? 1.5 : 2;

    const target = { x: host.clientWidth * 0.35, y: host.clientHeight * 0.4 };
    const s: FrameState = {
      time: 14, width: 1, height: 1, dpr: 1, px: target.x, py: target.y, warp: warp.current ?? 0,
      colors: getApp().palette.map(hexToRgb), gear: { x: 0, y: 0, r: 1 },
    };

    const measure = () => {
      s.width = host.clientWidth;
      s.height = host.clientHeight;
      s.dpr = Math.min(devicePixelRatio || 1, maxDpr) * scale;
      const wide = s.width >= 900;
      s.gear = wide
        ? { x: s.width * 0.79, y: s.height * 0.5, r: Math.min(s.width * 0.2, s.height * 0.36) }
        : { x: s.width * 0.84, y: s.height * 0.2, r: s.width * 0.3 };
    };

    const step = (now: number) => {
      raf = 0;
      if (stopped || !r) return;
      const dt = last ? Math.min(now - last, 100) : 16;
      last = now;
      s.time += dt / 1000;
      const ease = 1 - Math.exp(-dt / 140);
      s.px += (target.x - s.px) * ease;
      s.py += (target.y - s.py) * ease;
      s.warp += ((warp.current ?? 0) - s.warp) * ease;
      const want = getApp().palette.map(hexToRgb);
      s.colors.forEach((c, i) => c.forEach((v, j) => { c[j] = v + (want[i][j] - v) * ease; }));
      r.draw(s);

      // Drop resolution, then the renderer, if frames stay slow.
      frames++;
      if (dt > 26) slow++;
      if (frames === 60) {
        if (slow > 35) {
          if (scale > 0.6) { scale *= 0.75; measure(); }
          else if (kind === 'webgpu') { setGpuFailed(true); return; }
        }
        frames = 0; slow = 0;
      }
      if (visible) raf = requestAnimationFrame(step);
    };

    const start = () => { if (!raf && r && visible && kind !== 'still') { last = 0; raf = requestAnimationFrame(step); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const still = () => {
      if (!r) return;
      s.colors = getApp().palette.map(hexToRgb);
      s.warp = warp.current ?? 0;
      r.draw(s);
    };

    const onMove = (e: PointerEvent) => {
      const b = host.getBoundingClientRect();
      target.x = e.clientX - b.left;
      target.y = e.clientY - b.top;
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && !document.hidden;
      if (visible) start(); else stop();
    });
    const onVis = () => {
      visible = !document.hidden && host.getBoundingClientRect().bottom > 0;
      if (visible) start(); else stop();
    };
    const ro = new ResizeObserver(() => { measure(); if (kind === 'still') still(); });

    (async () => {
      if (kind === 'webgpu') {
        try {
          const { createWebGPU } = await import('./webgpu');
          if (stopped) return;
          const made = await createWebGPU(canvas, () => { if (!stopped) setGpuFailed(true); });
          if (stopped) { made?.destroy(); return; }
          r = made;
        } catch (e) { console.warn('WebGPU unavailable, using Canvas 2D', e); }
        if (!r) { setGpuFailed(true); return; }
      } else {
        r = createCanvas2D(canvas);
        if (!r) return;
      }
      measure();
      ro.observe(host);
      if (kind === 'still') { redraw.current = still; still(); }
      else {
        if (!coarse) window.addEventListener('pointermove', onMove, { passive: true });
        document.addEventListener('visibilitychange', onVis);
        io.observe(host);
        start();
      }
      canvas.style.opacity = '1';
    })();

    return () => {
      stopped = true;
      stop();
      redraw.current = null;
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVis);
      r?.destroy();
    };
  }, [kind, warp, mounted]);

  // The server can't know the device, so the CSS background stands in until hydration.
  if (!mounted) return null;
  // A canvas can only ever hold one context type, so a new kind needs a new element.
  return <canvas key={kind} ref={ref} aria-hidden="true" className="backdrop-canvas" data-kind={kind} />;
}
