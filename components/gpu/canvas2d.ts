import type { BackdropRenderer, FrameState } from './types';

const INK = '#0b0a0a';
const css = (c: number[]) => `rgb(${c.map((v) => Math.round(v * 255)).join(' ')})`;

/** Same picture as the shader, drawn with about fifteen filled paths. Cheap enough for any laptop. */
export function createCanvas2D(canvas: HTMLCanvasElement): BackdropRenderer | null {
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return null;

  function edgeX(k: number, y: number, s: FrameState, gap: number) {
    const u = y / s.height;
    const t = s.time * 0.25;
    const amp = s.height * (0.07 + s.warp * 0.1);
    let x = k * gap - u * s.height * 0.42
      + amp * Math.sin(u * 4.2 + k * 0.55 + t)
      + amp * 0.75 * Math.sin(u * 7.5 - k * 0.9 - t * 1.3)
      + amp * 0.4 * Math.cos(u * 12 + k * 1.7 + t * 0.8);
    const dx = x - s.px;
    const dy = y - s.py;
    x += dx * 0.5 * Math.exp(-(dx * dx + dy * dy) / (s.height * s.height * 0.05));
    return x;
  }

  function gear(s: FrameState) {
    const { x, y, r } = s.gear;
    const tx = Math.max(-1, Math.min(1, (s.px - x) / (r * 3)));
    const ty = Math.max(-1, Math.min(1, (s.py - y) / (r * 3)));
    const ox = -tx * r * 0.16 - r * 0.05;
    const oy = -ty * r * 0.16 + r * 0.12;
    const spin = s.time * 0.12 + s.warp * Math.PI;
    const path = (cx: number, cy: number) => {
      ctx!.beginPath();
      for (let i = 0; i <= 144; i++) {
        const a = (i / 144) * Math.PI * 2;
        const rr = r * (0.83 + 0.075 * Math.cos(a * 12));
        ctx![i ? 'lineTo' : 'moveTo'](cx + Math.cos(a + spin) * rr * (1 - Math.abs(tx) * 0.12), cy + Math.sin(a + spin) * rr * (1 - Math.abs(ty) * 0.12));
      }
      ctx!.closePath();
    };
    ctx!.lineWidth = 8;
    path(x + ox, y + oy);
    ctx!.fillStyle = css(s.colors[1]); ctx!.fill(); ctx!.stroke();
    path(x, y);
    ctx!.fillStyle = css(s.colors[2]); ctx!.fill(); ctx!.stroke();
    ctx!.lineWidth = 6;
    ctx!.beginPath(); ctx!.arc(x, y, r * 0.57, 0, 7); ctx!.stroke();
    const bx = x - ox * 0.8;
    const by = y - oy * 0.8;
    ctx!.save();
    ctx!.beginPath(); ctx!.arc(bx, by, r * 0.36, 0, 7);
    ctx!.fillStyle = css(s.colors[3]); ctx!.fill();
    ctx!.clip();
    ctx!.beginPath(); ctx!.arc(bx - r * 0.07, by - r * 0.08, r * 0.35, 0, 7);
    ctx!.fillStyle = css(s.colors[4]); ctx!.fill();
    ctx!.restore();
    ctx!.beginPath(); ctx!.arc(bx, by, r * 0.36, 0, 7); ctx!.stroke();
    ctx!.beginPath(); ctx!.arc(bx - r * 0.15, by - r * 0.17, r * 0.045, 0, 7);
    ctx!.fillStyle = '#fff'; ctx!.fill();
  }

  return {
    draw(s) {
      const w = Math.max(1, Math.round(s.width * s.dpr));
      const h = Math.max(1, Math.round(s.height * s.dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
      ctx.strokeStyle = INK;
      ctx.lineJoin = 'round';
      ctx.lineWidth = 7;
      const gap = Math.max(110, s.height * 0.27);
      const first = -2;
      const last = Math.ceil((s.width + s.height * 0.6) / gap) + 2;
      ctx.fillStyle = css(s.colors[(first + 10 - 1) % 5]);
      ctx.fillRect(0, 0, s.width, s.height);
      for (let k = first; k < last; k++) {
        ctx.beginPath();
        for (let y = -20; y <= s.height + 20; y += 18) ctx.lineTo(edgeX(k, y, s, gap), y);
        ctx.lineTo(s.width + 2000, s.height + 20);
        ctx.lineTo(s.width + 2000, -20);
        ctx.closePath();
        ctx.fillStyle = css(s.colors[(k + 10) % 5]);
        ctx.fill();
        ctx.stroke();
      }
      gear(s);
    },
    destroy() { /* nothing held outside the canvas */ },
  };
}
