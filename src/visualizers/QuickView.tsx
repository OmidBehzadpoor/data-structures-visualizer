import { slot, type QuickState } from '../algorithms/quickSort';
import type { Step } from '../algorithms/types';

const W = 640, BASE = 210, TOP = 36;

export default function QuickView({ step }: { step: Step<QuickState> }) {
  const { a, lo, hi, i, j, pivotAt, placed, compares, swaps, depth, status } = step.state;
  const n = a.length, cw = Math.min(56, (W - 40) / n), x0 = (W - cw * n) / 2;
  const min = Math.min(0, ...a), max = Math.max(1, ...a);
  const h = (v: number) => 16 + ((v - min) / (max - min || 1)) * (BASE - TOP - 16);
  const fill = (k: number) => (k === pivotAt ? '#ff6b81' : status === 'ok' || placed.includes(k) ? '#35d6a4' : step.highlight.includes(slot(k)) ? '#ffc247' : k >= lo && k <= hi && i !== null && k <= i && k >= lo ? '#c4a5ff' : '#6f86ff');
  const mid = (k: number) => x0 + k * cw + cw / 2;
  return (
    <div dir="ltr">
      <svg viewBox={`0 0 ${W} 290`} className="mx-auto block w-full max-w-[680px]" role="img"
        aria-label={`آرایه ${a.join('، ')}؛ بازه‌ی ${lo} تا ${hi}؛ ${compares} مقایسه`}>
        {hi > lo && status !== 'ok' && <rect x={x0 + lo * cw} y={TOP - 14} width={(hi - lo + 1) * cw} height={BASE - TOP + 40} rx="10" fill="none" className="stroke-st-dash" strokeWidth="1.5" strokeDasharray="5 4" />}
        {a.map((v, k) => (
          <g key={k} opacity={status === 'ok' || placed.includes(k) || (k >= lo && k <= hi) ? 1 : 0.35}>
            <rect x={x0 + k * cw + 2} y={BASE - h(v)} width={cw - 4} height={h(v)} rx="5" fill={fill(k)} />
            <text x={mid(k)} y={BASE - h(v) - 5} textAnchor="middle" className="fill-st1" fontSize={cw < 26 ? 10 : 13} fontWeight="bold">{v}</text>
            <text x={mid(k)} y={BASE + 16} textAnchor="middle" className="fill-st4" fontSize={cw < 26 ? 8 : 11}>{k}</text>
          </g>
        ))}
        {j !== null && <text x={mid(j)} y={BASE + 34} textAnchor="middle" className="fill-st1" fontSize="13" fontWeight="bold">▲j</text>}
        {i !== null && i >= 0 && i >= lo && <text x={mid(i)} y={BASE + 50} textAnchor="middle" className="fill-st2" fontSize="13" fontWeight="bold">▲i</text>}
        <text x="12" y="282" className="fill-st3" fontSize="13">{`comparisons = ${compares}   ·   swaps = ${swaps}   ·   depth = ${depth}`}</text>
      </svg>
      <p dir="rtl" className="stage-note text-center text-xs text-st3">صورتی: محور · زرد: در حال بررسی · بنفش: کوچک‌تر یا مساوی محور · سبز: سر جای نهایی · کادر خط‌چین: بازه‌ی فعلی</p>
    </div>
  );
}
