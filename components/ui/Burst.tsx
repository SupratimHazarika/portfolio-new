import type { ReactNode } from 'react';

const path = (() => {
  const n = 12;
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const b = a + Math.PI / n;
    const c = a + (Math.PI * 2) / n;
    const pt = (r: number, t: number) => `${(50 + r * Math.cos(t)).toFixed(2)} ${(50 + r * Math.sin(t)).toFixed(2)}`;
    if (i === 0) d += `M${pt(37, a)}`;
    d += `Q${pt(61, b)} ${pt(37, c)}`;
  }
  return d + 'Z';
})();

export default function Burst({ size = 64, color = 4, children, spin, className = '' }: { size?: number; color?: number; children?: ReactNode; spin?: boolean; className?: string }) {
  return (
    <span className={`burst ${className}`} style={{ width: size, height: size, color: `var(--on${color})`, fontSize: size * 0.3 }} aria-hidden={children ? undefined : true}>
      <svg viewBox="0 0 100 100" aria-hidden="true" data-spin={spin ? '' : undefined}>
        <path d={path} fill={`var(--c${color})`} stroke="var(--line)" strokeWidth={size > 100 ? 4 : 5.5} strokeLinejoin="round" />
      </svg>
      {children && <span>{children}</span>}
    </span>
  );
}
