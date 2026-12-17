'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import Burst from '@/components/ui/Burst';
import { Icon } from '@/components/ui/icons';
import { site } from '@/content/site';
import { luminance, hexToRgb, presets } from '@/lib/palette';
import { actions, badges, useApp, useXpGain, xpLevels, xpSummary, XP_MAX, type RendererPref } from '@/lib/store';
import NavLink, { navItems } from './NavLink';
import Swatches from './Swatches';

function XpPill({ onClick }: { onClick: () => void }) {
  const { events } = useApp();
  const { xp, level, name, next } = xpSummary(events);
  const bounds = [...xpLevels.map((l) => l.at), XP_MAX];
  return (
    <button className="xp" onClick={onClick} aria-label={`${xp} XP, level ${level}: ${name}. Open menu and badges.`}>
      <Burst size={46} color={2}>{level}</Burst>
      <span>
        <span className="flex items-baseline justify-between gap-5">
          <span className="wide text-[17px]" style={{ fontWeight: 800 }}>{xp} <small className="text-[11px]">XP</small></span>
          <span className="mono hidden lg:inline" style={{ fontSize: 11.5 }}>{next ? `${next.name} at ${next.at} XP` : 'All levels reached'}</span>
        </span>
        <span className="xp-bar" aria-hidden="true">
          {[2, 3, 4, 5].map((c, i) => {
            const f = Math.max(0, Math.min(1, (xp - bounds[i]) / (bounds[i + 1] - bounds[i])));
            return <i key={c}><b className={`bg-${c}`} style={{ transform: `scaleX(${f})` }} /></i>;
          })}
        </span>
      </span>
    </button>
  );
}

function Toast() {
  const gain = useXpGain();
  const [gone, setGone] = useState(0);
  useEffect(() => {
    if (!gain) return;
    const t = setTimeout(() => setGone(gain.key), 2800);
    return () => clearTimeout(t);
  }, [gain]);
  const show = gain && gain.key !== gone;
  return (
    <>
      <div aria-live="polite" className="sr-only">{show && (gain.levelUp || gain.badge) ? `${gain.levelUp ?? ''} ${gain.badge ? `Badge earned: ${gain.badge}` : ''}` : ''}</div>
      {show && (
        <div className="toast" key={gain.key} aria-hidden="true">
          <span className="pill bg-5 on mono">+{gain.points} XP</span>
          <span className="pill on mono">{gain.badge ? `Badge: ${gain.badge}` : gain.levelUp ?? gain.label}</span>
        </div>
      )}
    </>
  );
}

/** Maps thumbnail brightness onto the current palette, darkest to lightest. */
function TintFilter() {
  const { palette } = useApp();
  const s = [...palette].sort((a, b) => luminance(a) - luminance(b));
  const ramp = [s[0], s[0], s[2], s[3], s[4], s[4]].map(hexToRgb);
  const row = (ch: number) => ramp.map((c) => c[ch].toFixed(3)).join(' ');
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <filter id="tint" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0" />
        <feComponentTransfer><feFuncR type="table" tableValues={row(0)} /><feFuncG type="table" tableValues={row(1)} /><feFuncB type="table" tableValues={row(2)} /></feComponentTransfer>
      </filter>
    </svg>
  );
}

function Dock() {
  const pathname = usePathname();
  const [active, setActive] = useState('home');
  useEffect(() => {
    if (pathname !== '/') return;
    const els = navItems.map((n) => document.getElementById(n.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
    }, { rootMargin: '-45% 0px -54% 0px' });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [pathname]);
  const current = pathname === '/' ? active : 'projects';
  return (
    <nav className="dock" aria-label="Sections">
      {navItems.map((n) => <NavLink key={n.id} id={n.id} aria-current={current === n.id ? 'true' : undefined}>{n.label}</NavLink>)}
    </nav>
  );
}

const renderers: { id: RendererPref; label: string }[] = [{ id: 'auto', label: 'Best available' }, { id: 'canvas', label: 'Canvas 2D' }, { id: 'still', label: 'Still' }];

export default function Chrome() {
  const { theme, palette, renderer, events } = useApp();
  const dialog = useRef<HTMLDialogElement>(null);
  const open = () => dialog.current?.showModal();
  const close = () => dialog.current?.close();
  return (
    <>
      <TintFilter />
      <header className="topbar">
        <div className="shell">
          <NavLink id="home" className="logo" aria-label={`${site.name}, home`}><Burst size={62} color={4}>{site.initials}</Burst></NavLink>
          <div className="lg:ml-[7vw]"><XpPill onClick={open} /></div>
          <div className="flex-1" />
          <div className="hidden md:block"><Swatches /></div>
          <button className="round !hidden md:!grid" onClick={actions.shuffle} aria-label="Shuffle palette" title="Shuffle palette"><Icon name="shuffle" /></button>
          <button className="round" onClick={actions.toggleTheme} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}><Icon name={theme === 'dark' ? 'sun' : 'moon'} /></button>
          <button className="round" onClick={open} aria-label="Open menu"><Icon name="menu" /></button>
        </div>
      </header>
      <Toast />
      <Dock />
      <dialog ref={dialog} className="menu" aria-label="Menu" data-lenis-prevent>
        <div className="shell py-5">
          <div className="flex items-center justify-between">
            <Burst size={62} color={4}>{site.initials}</Burst>
            <button className="round" onClick={close} aria-label="Close menu"><Icon name="close" /></button>
          </div>
          <div className="mt-6 grid gap-12 lg:grid-cols-[1.15fr_1fr]">
            <nav aria-label="Main">
              {navItems.map((n) => <NavLink key={n.id} id={n.id} className="menu-link wide" onClick={close}>{n.label}</NavLink>)}
            </nav>
            <div className="grid content-start gap-9 pb-10">
              <section>
                <h2 className="mono mb-3">Palette</h2>
                <div className="flex flex-wrap gap-2.5">
                  {presets.map((p) => (
                    <button key={p.id} className="pill" aria-pressed={p.colors.join() === palette.join()} onClick={() => actions.setPalette(p.colors)}>
                      <span className="flex" aria-hidden="true">{p.colors.map((x) => <i key={x} className="-ml-1.5 h-4 w-4 rounded-full border-2 border-black first:ml-0" style={{ background: x }} />)}</span>{p.name}
                    </button>
                  ))}
                </div>
                <div className="mt-4 flex items-center gap-3"><Swatches /><button className="pill bg-5" onClick={actions.shuffle}><Icon name="shuffle" /> Shuffle</button></div>
                <p className="mt-3 text-[15px] text-mute">Tap a colour to keep it, then shuffle the others.</p>
              </section>
              <section>
                <h2 className="mono mb-3">Hero graphics</h2>
                <div className="flex flex-wrap gap-2.5">{renderers.map((r) => <button key={r.id} className="pill" aria-pressed={renderer === r.id} onClick={() => actions.setRenderer(r.id)}>{r.label}</button>)}</div>
              </section>
              <section>
                <h2 className="mono mb-3">Badges</h2>
                <ul className="grid gap-x-5 gap-y-3 sm:grid-cols-2">
                  {badges.map((b, i) => {
                    const got = b.test(events);
                    return (
                      <li key={b.id} className="flex items-center gap-3" style={{ opacity: got ? 1 : 0.72 }}>
                        <span style={{ filter: got ? undefined : 'grayscale(1)' }}><Burst size={46} color={(i % 4) + 2}>{got ? <Icon name="check" size={17} /> : '?'}</Burst></span>
                        <span className="leading-tight"><strong>{b.label}{got && <span className="sr-only"> (earned)</span>}</strong><br /><span className="text-[15px] text-mute">{b.hint}</span></span>
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-4 text-[15px] text-mute">XP is just for fun. Everything is open already. <button className="underline underline-offset-4" onClick={actions.resetXp}>Reset XP</button></p>
              </section>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
