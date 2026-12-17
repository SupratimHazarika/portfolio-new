'use client';
export default function Slider({ label, value, min, max, step = 1, onChange, show }: { label: string; value: number; min: number; max: number; step?: number; onChange: (n: number) => void; show?: string }) {
  return (
    <label className="block">
      <span className="flex justify-between gap-3 font-semibold"><span>{label}</span><span className="mono text-[14px]">{show ?? value}</span></span>
      <input className="range mt-1" type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}
