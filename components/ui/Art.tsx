import type { ReactNode } from 'react';
import type { ArtName } from '@/content/experience';

/** Hand-drawn covers for work without a shareable screenshot. They use the live palette. */
const K = '#0b0a0a';
const W = '#f8f2ea';
const c = (n: number) => `var(--c${n})`;
const R = ({ x, y, w, h, f, r = 12 }: { x: number; y: number; w: number; h: number; f: string; r?: number }) => <rect x={x} y={y} width={w} height={h} rx={r} fill={f} />;
const C = ({ x, y, r, f }: { x: number; y: number; r: number; f: string }) => <circle cx={x} cy={y} r={r} fill={f} />;
const L = ({ d, w }: { d: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} />;

const art: Record<ArtName, [number, ReactNode]> = {
  server: [1, <>
    <path d="M-10 190Q90 130 200 190T410 170V260H-10Z" fill={c(2)} />
    {[0, 1, 2].map((i) => <g key={i}><R x={110} y={38 + i * 56} w={180} h={46} f={c(3 + i)} /><C x={136} y={61 + i * 56} r={7} f={W} /><C x={160} y={61 + i * 56} r={7} f={c(2)} /><L d={`M200 ${61 + i * 56}h66`} w={6} /></g>)}
  </>],
  schema: [3, <>
    <path d="M-10 60Q100 120 210 50T410 80V-10H-10Z" fill={c(5)} />
    <L d="M150 92h50v70h50M150 110h-70v60" w={6} />
    {[[60, 52, 4], [246, 112, 2], [38, 152, 1]].map(([x, y, f]) => <g key={x}><R x={x} y={y} w={112} h={76} f={W} /><path d={`M${x} ${y + 24}v-12a12 12 0 0 1 12-12h88a12 12 0 0 1 12 12v12z`} fill={c(f)} /><L d={`M${x + 16} ${y + 42}h56M${x + 16} ${y + 58}h76`} w={5} /></g>)}
  </>],
  dashboard: [2, <>
    <R x={50} y={36} w={300} h={180} f={W} r={18} /><path d="M50 72V54a18 18 0 0 1 18-18h264a18 18 0 0 1 18 18v18z" fill={c(5)} />
    <C x={74} y={54} r={5} f={c(2)} /><C x={92} y={54} r={5} f={c(4)} />
    {[60, 92, 48, 108, 80].map((h, i) => <R key={i} x={76 + i * 30} y={196 - h} w={20} h={h} f={c((i % 4) + 1)} r={5} />)}
    <circle cx="288" cy="138" r="40" fill={c(3)} /><path d="M288 138V98a40 40 0 0 1 36 58z" fill={c(4)} />
  </>],
  auth: [4, <>
    <path d="M-10 170Q110 220 220 160T410 180V260H-10Z" fill={c(3)} />
    <path d="M200 24l84 30v58c0 52-36 86-84 108-48-22-84-56-84-108V54z" fill={c(1)} />
    <path d="M200 46l62 22v46c0 38-26 64-62 82-36-18-62-44-62-82V68z" fill={c(5)} />
    <C x={200} y={106} r={20} f={W} /><path d="M192 120h16l6 40h-28z" fill={W} />
  </>],
  api: [5, <>
    <path d="M-10 40Q90 100 190 40T410 60V-10H-10Z" fill={c(2)} />
    <L d="M92 124h216M200 124V62M200 124v70" w={7} />
    <C x={200} y={124} r={42} f={c(1)} /><C x={84} y={124} r={26} f={c(3)} /><C x={316} y={124} r={26} f={c(4)} /><C x={200} y={48} r={22} f={W} /><C x={200} y={206} r={22} f={c(2)} />
    <path d="M190 106l-16 18 16 18M210 106l16 18-16 18" fill="none" stroke={W} strokeWidth="7" />
  </>],
  mfe: [1, <>
    <path d="M-10 150Q80 90 200 150T410 120V260H-10Z" fill={c(3)} />
    <g transform="rotate(-4 200 120)">
      <R x={78} y={34} w={244} h={44} f={c(5)} /><R x={78} y={88} w={72} h={118} f={c(2)} /><R x={160} y={88} w={102} h={72} f={c(4)} /><R x={160} y={170} w={162} h={36} f={W} />
      <g transform="translate(14 -10) rotate(8 296 122)"><R x={272} y={88} w={62} h={72} f={c(2)} /></g>
      <L d="M98 56h70M284 56h18M96 112h36M96 132h26M180 112h60M180 132h38" w={6} />
    </g>
  </>],
  chat: [3, <>
    <path d="M-10 40Q110 90 230 30T410 50V260H-10Z" fill={c(2)} />
    <path d="M60 50h170a20 20 0 0 1 20 20v40a20 20 0 0 1-20 20H110l-30 26v-26H60a20 20 0 0 1-20-20V70a20 20 0 0 1 20-20z" fill={W} />
    <path d="M190 116h150a20 20 0 0 1 20 20v40a20 20 0 0 1-20 20v26l-30-26H190a20 20 0 0 1-20-20v-40a20 20 0 0 1 20-20z" fill={c(4)} />
    <C x={110} y={90} r={10} f={c(1)} /><C x={145} y={90} r={10} f={c(2)} /><C x={180} y={90} r={10} f={c(3)} /><L d="M200 146h120M200 166h74" w={7} />
  </>],
  ship: [4, <>
    <C x={310} y={62} r={36} f={c(5)} />
    <path d="M86 148h230l-34 56H124z" fill={c(2)} />
    <R x={126} y={104} w={48} h={44} f={c(1)} r={4} /><R x={176} y={104} w={48} h={44} f={c(5)} r={4} /><R x={226} y={104} w={48} h={44} f={W} r={4} /><R x={152} y={60} w={48} h={44} f={c(3)} r={4} /><R x={202} y={60} w={48} h={44} f={c(2)} r={4} />
    <path d="M-10 196q35-24 70 0t70 0 70 0 70 0 70 0 80 0V260H-10Z" fill={c(3)} />
  </>],
  neural: [2, <>
    <path d="M-10 180Q100 130 210 190T410 160V260H-10Z" fill={c(1)} />
    {[60, 120, 180].flatMap((y) => [45, 95, 145, 195].map((z) => <L key={`${y}${z}`} d={`M90 ${y}L200 ${z}`} w={3} />))}
    {[45, 95, 145, 195].flatMap((y) => [85, 155].map((z) => <L key={`${y}${z}b`} d={`M200 ${y}L310 ${z}`} w={3} />))}
    {[60, 120, 180].map((y) => <C key={y} x={90} y={y} r={19} f={c(5)} />)}{[45, 95, 145, 195].map((y) => <C key={y} x={200} y={y} r={19} f={c(3)} />)}{[85, 155].map((y) => <C key={y} x={310} y={y} r={22} f={c(4)} />)}
  </>],
  rag: [1, <>
    <path d="M-10 90Q90 30 200 90T410 60V-10H-10Z" fill={c(3)} />
    <g transform="rotate(-8 90 130)"><R x={46} y={74} w={88} h={112} f={W} /><L d="M64 102h52M64 122h52M64 142h34" w={6} /></g>
    <path d="M166 96v76c0 12 18 20 42 20s42-8 42-20V96z" fill={c(2)} /><ellipse cx="208" cy="96" rx="42" ry="18" fill={c(5)} /><L d="M166 134c0 12 18 20 42 20s42-8 42-20" />
    <path d="M276 92h74a16 16 0 0 1 16 16v44a16 16 0 0 1-16 16h-40l-24 22v-22h-10a16 16 0 0 1-16-16v-44a16 16 0 0 1 16-16z" fill={c(4)} /><L d="M282 120h62M282 140h40" w={6} />
  </>],
  drift: [1, <>
    <path d="M-10 206Q60 206 110 110T200 50 290 130 410 206V260H-10Z" fill={c(3)} />
    <path d="M70 216Q150 206 200 130T284 76 360 150 420 206V260H70Z" fill={c(2)} fillOpacity=".92" />
    <L d="M200 50V216" w={5} /><path d="M284 76V216" strokeDasharray="10 9" fill="none" />
    <path d="M212 34h52l-12-12m12 12-12 12" fill="none" stroke={c(5)} strokeWidth="8" />
    {[96, 132, 168, 244, 318, 352].map((x, i) => <C key={x} x={x} y={i % 2 ? 188 : 206} r={9} f={i > 3 ? c(5) : c(4)} />)}
  </>],
  shortener: [3, <>
    <path d="M-10 150Q100 90 210 150T410 130V260H-10Z" fill={c(1)} />
    <g transform="rotate(-24 200 120)"><rect x="52" y="84" width="160" height="72" rx="36" fill={c(5)} /><rect x="84" y="106" width="96" height="28" rx="14" fill={c(3)} /><rect x="188" y="84" width="160" height="72" rx="36" fill={c(2)} /><rect x="220" y="106" width="96" height="28" rx="14" fill={c(3)} /><path d="M176 84a36 36 0 0 1 36 36" fill="none" stroke={c(5)} strokeWidth="18" /></g>
  </>],
  resume: [2, <>
    <path d="M-10 60Q100 120 220 50T410 80V-10H-10Z" fill={c(4)} />
    <g transform="rotate(6 200 130)"><R x={146} y={38} w={136} h={176} f={c(5)} /></g><g transform="rotate(-6 190 130)"><R x={122} y={36} w={136} h={176} f={W} /><C x={154} y={70} r={16} f={c(3)} /><L d="M184 62h50M184 80h34M142 112h96M142 134h96M142 156h62" w={7} /></g>
    <C x={268} y={172} r={30} f={c(1)} /><path d="M254 172l10 11 19-21" fill="none" stroke={W} strokeWidth="7" />
  </>],
  plants: [4, <>
    <C x={316} y={62} r={34} f={c(5)} /><path d="M-10 190Q100 150 210 190T410 180V260H-10Z" fill={c(1)} />
    <L d="M200 170V76" w={7} /><path d="M200 120C150 116 124 88 118 48c46 0 78 26 82 72z" fill={c(3)} /><path d="M200 140c50-2 78-30 86-74-50 0-84 28-86 74z" fill={c(5)} /><path d="M200 84c-18-20-18-44 0-66 18 22 18 46 0 66z" fill={c(2)} />
    <path d="M152 164h96l-14 56h-68z" fill={c(2)} /><R x={144} y={152} w={112} h={22} f={W} r={8} />
  </>],
  blog: [5, <>
    <path d="M-10 170Q90 110 200 170T410 150V260H-10Z" fill={c(2)} />
    <g transform="rotate(-5 160 120)"><R x={62} y={46} w={180} h={150} f={W} /><R x={80} y={64} w={144} h={48} f={c(3)} r={6} /><L d="M80 132h144M80 152h144M80 172h82" w={7} /></g>
    <g transform="rotate(38 290 110)"><path d="M274 40h34v110l-17 30-17-30z" fill={c(1)} /><path d="M274 150h34l-17 30z" fill={W} /></g>
  </>],
  docs: [3, <>
    <path d="M-10 70Q90 10 200 70T410 40V-10H-10Z" fill={c(5)} /><R x={88} y={40} w={224} h={176} f={W} /><L d="M112 76h150M112 102h176M112 128h110M112 154h160" w={8} />
    <path d="M222 112l6 52 14-15 20-2z" fill={c(2)} /><path d="M120 142l6 52 14-15 20-2z" fill={c(1)} /><R x={262} y={150} w={70} h={26} f={c(2)} r={13} /><R x={160} y={182} w={70} h={26} f={c(1)} r={13} />
  </>],
};

export default function Art({ name, title }: { name: ArtName; title?: string }) {
  const [bg, body] = art[name];
  return (
    <svg className="art" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <rect width="400" height="240" fill={c(bg)} />
      <g stroke={K} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">{body}</g>
    </svg>
  );
}
