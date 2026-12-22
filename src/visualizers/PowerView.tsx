import { frame, type PowState } from '../algorithms/power';
import type { Step } from '../algorithms/types';

const W = 660, ROW = 64, TOP = 40, BW = 290, BH = 40, XL = 14, XR = 356;
const base = (x: number) => (x < 0 ? `(${x})` : String(x));

// مثل شکل اسلاید: ستون چپ «تقسیم» از بالا به پایین، ستون راست «ترکیب» از پایین به بالا
export default function PowerView({ step }: { step: Step<PowState> }) {
  const { x, frames, active, muls, n } = step.state;
  const b = base(x);
  const rows = Math.floor(Math.log2(Math.max(1, n))) + 2;
  const height = TOP + rows * ROW + 36;
  const y = (i: number) => TOP + i * ROW;
  const hot = (i: number) => step.highlight.includes(frame(i));
  const label = (i: number) => {
    const f = frames[i]!;
    if (f.n === 0) return `${b}^0 = 1`;
    const h = Math.floor(f.n / 2);
    return f.n % 2 === 0 ? `${b}^${f.n} = (${b}^${h})²` : `${b}^${f.n} = ${b} · (${b}^${h})²`;
  };
  return (
    <div dir="ltr">
      <svg viewBox={`0 0 ${W} ${height}`} className="mx-auto block w-full max-w-[680px]" role="img"
        aria-label={`محاسبه‌ی ${b} به توان ${n}؛ ${frames.map((f) => `n=${f.n}${f.value !== null ? ` مقدار ${f.value}` : ''}`).join('، ')}`}>
        <defs><marker id="pw-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" className="fill-st3" /></marker></defs>
        <text x={XL + BW / 2} y="24" textAnchor="middle" className="fill-st2" fontSize="16" fontWeight="bold">تقسیم</text>
        <text x={XR + BW / 2} y="24" textAnchor="middle" className="fill-st2" fontSize="16" fontWeight="bold">ترکیب</text>
        {frames.map((f, i) => (
          <g key={i}>
            <rect x={XL} y={y(i)} width={BW} height={BH} rx="10" fill={hot(i) && f.value === null ? '#ffc247' : '#6f86ff'} stroke={active === i ? '#fff' : 'none'} strokeWidth="3" />
            <text x={XL + BW / 2} y={y(i) + 26} textAnchor="middle" fill="#0d1436" fontWeight="bold" fontSize="15">{label(i)}</text>
            {i < frames.length - 1 && <line x1={XL + BW / 2} y1={y(i) + BH + 2} x2={XL + BW / 2} y2={y(i + 1) - 3} className="stroke-st3" strokeWidth="2" markerEnd="url(#pw-arrow)" />}
            {f.value !== null && (
              <>
                <rect x={XR} y={y(i)} width={BW} height={BH} rx="10" fill={step.state.phase === 'done' ? '#35d6a4' : hot(i) ? '#ffc247' : '#35d6a4'} stroke={active === i ? '#fff' : 'none'} strokeWidth="3" />
                <text x={XR + BW / 2} y={y(i) + 26} textAnchor="middle" fill="#0d1436" fontWeight="bold" fontSize={f.value.length > 22 ? 11 : f.value.length > 14 ? 13 : 15}>{`${b}^${f.n} = ${f.value}`}</text>
                {i > 0 && frames[i - 1]!.value !== null && <line x1={XR + BW / 2} y1={y(i) - 3} x2={XR + BW / 2} y2={y(i - 1) + BH + 2} className="stroke-st3" strokeWidth="2" markerEnd="url(#pw-arrow)" />}
              </>
            )}
          </g>
        ))}
        <text x={W / 2} y={height - 10} textAnchor="middle" className="fill-st3" fontSize="14">{`تعداد ضرب‌ها در این روش: ${muls} · روش اول: ${n} بار ضرب`}</text>
      </svg>
    </div>
  );
}
