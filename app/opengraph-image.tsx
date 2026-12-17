import { ImageResponse } from 'next/og';
import { defaultPalette as c } from '@/lib/palette';
export const alt = 'Supratim Hazarika, Frontend and Applied AI Engineer';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export default function Og() {
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', background: c[2] }}>
      {[1, 3, 4, 0, 1].map((k, i) => <div key={i} style={{ position: 'absolute', left: i * 270 - 60, top: -90, width: 270, height: 830, background: c[k], borderLeft: '10px solid #0b0a0a', transform: 'skewX(-14deg)' }} />)}
      <div style={{ position: 'absolute', left: 64, bottom: 64, display: 'flex', flexDirection: 'column', background: '#f8f2ea', border: '10px solid #0b0a0a', borderRadius: 44, padding: '38px 54px', color: '#0b0a0a' }}>
        <div style={{ fontSize: 92, lineHeight: 1, letterSpacing: -4 }}>Supratim Hazarika</div><div style={{ fontSize: 42, marginTop: 20 }}>Frontend & Applied AI Engineer</div>
      </div>
    </div>, size);
}
