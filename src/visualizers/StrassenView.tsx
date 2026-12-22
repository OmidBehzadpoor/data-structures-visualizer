import type { Mat, StrassenState } from '../algorithms/strassen';
import type { Step } from '../algorithms/types';

const QCOL = ['#9ec5ff', '#ffb3b3', '#b6e6b0', '#ffe08a']; // رنگ بلوک‌ها مثل اسلاید: ۱۱ آبی، ۱۲ قرمز، ۲۱ سبز، ۲۲ زرد
const NAMES = ['11', '12', '21', '22'];
const ink = '#0d1436';

// عرض خانه با طول بلندترین عدد زیاد می‌شود تا عدد چندرقمی یا منفی از خانه بیرون نزند
const chars = (...ms: (Mat | null)[]) => Math.max(1, ...ms.flatMap((m) => (m ? m.flat().map((v) => String(v).length) : [1])));
const widthFor = (base: number, len: number) => Math.max(base, len * 8.6 + 12);

function Grid({ m, s, x, y, cw, ch, fill }: { m: Mat | null; s: number; x: number; y: number; cw: number; ch: number; fill: string }) {
  return (
    <g>
      {Array.from({ length: s }, (_, r) => Array.from({ length: s }, (_, c) => (
        <g key={`${r}-${c}`}>
          <rect x={x + c * cw} y={y + r * ch} width={cw - 2} height={ch - 2} rx="3" fill={m ? fill : 'none'} stroke={m ? 'none' : '#8a94c8'} strokeWidth="1" strokeDasharray={m ? undefined : '3 3'} />
          {m && <text x={x + c * cw + (cw - 2) / 2} y={y + r * ch + ch / 2 + 4} textAnchor="middle" fill={ink} fontWeight="bold" fontSize="13">{m[r]![c]}</text>}
        </g>
      )))}
    </g>
  );
}

// ماتریس کامل با چهار بلوک رنگی
function Quad({ m, name, x, y, cw, ch, hl }: { m: Mat; name: 'A' | 'B'; x: number; y: number; cw: number; ch: number; hl: string[] }) {
  const n = m.length, s = n / 2;
  return (
    <g>
      <text x={x - 8} y={y + (n * ch) / 2 + 5} textAnchor="end" className="fill-st2" fontSize="18" fontWeight="bold">{name}</text>
      {m.map((row, r) => row.map((v, c) => {
        const q = (r >= s ? 2 : 0) + (c >= s ? 1 : 0);
        return (
          <g key={`${r}-${c}`}>
            <rect x={x + c * cw} y={y + r * ch} width={cw - 2} height={ch - 2} rx="3" fill={QCOL[q]} />
            <text x={x + c * cw + (cw - 2) / 2} y={y + r * ch + ch / 2 + 4} textAnchor="middle" fill={ink} fontWeight="bold" fontSize="13">{v}</text>
          </g>
        );
      }))}
      {[0, 1, 2, 3].map((q) => {
        const on = hl.includes(`${name}${NAMES[q]}`);
        return <rect key={q} x={x + (q % 2) * s * cw - 2} y={y + Math.floor(q / 2) * s * ch - 2} width={s * cw + 2} height={s * ch + 2} rx="5" fill="none" stroke={on ? '#ffc247' : '#8a94c8'} strokeWidth={on ? 3.5 : 1} strokeDasharray={on ? undefined : '3 3'} />;
      })}
      {[0, 1, 2, 3].map((q) => <text key={`t${q}`} x={x + (q % 2) * s * cw + 2} y={y + Math.floor(q / 2) * s * ch - 6 + (q >= 2 ? s * ch + 12 : 0)} className="fill-st3" fontSize="10">{`${name}${NAMES[q]}`}</text>)}
    </g>
  );
}

export default function StrassenView({ step }: { step: Step<StrassenState> }) {
  const { n, A, B, M, C, result, blockMuls, verified } = step.state;
  const hl = step.highlight;
  const s = n / 2;
  const chA = n === 2 ? 36 : 30, chM = n === 2 ? 34 : 28;
  const cwA = widthFor(chA, chars(A, B));
  const cwM = widthFor(chM, chars(...M, ...C, result));
  const ay = 38, ax = 44, bx = ax + n * cwA + 100;
  const mw = s * cwM + 18, mGap = 8, mRow = 7 * mw + 6 * mGap;
  const bw = s * cwM + 30, cGap = 14, cRow = 4 * bw + 3 * cGap;
  const W = Math.max(720, mRow + 40, bx + n * cwA + 120, 20 + cRow + 50 + n * cwM + 20);
  const mY = ay + n * chA + 40, mX = (W - mRow) / 2;
  const cY = mY + s * chM + 70;
  const footY = cY + Math.max(s * chM + 38, n * chM) + 22;
  const H = footY + 12;
  return (
    <div dir="ltr">
      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block w-full" style={{ maxWidth: Math.min(W, 960) }} role="img"
        aria-label={`ضرب ${n}×${n} با استراسن؛ ${blockMuls} ضرب بلوکی انجام شده${result ? '؛ نتیجه محاسبه شد' : ''}`}>
        <Quad m={A} name="A" x={ax} y={ay} cw={cwA} ch={chA} hl={hl} />
        <Quad m={B} name="B" x={bx} y={ay} cw={cwA} ch={chA} hl={hl} />
        <text x={bx + n * cwA + 40} y={ay + (n * chA) / 2 + 5} className="fill-st3" fontSize="13">{`n = ${n}`}</text>
        {M.map((m, i) => {
          const x = mX + i * (mw + mGap), on = hl.includes(`M${i + 1}`);
          return (
            <g key={i}>
              <rect x={x} y={mY - 8} width={mw} height={s * chM + 38} rx="8" fill="none" stroke={on ? '#ffc247' : '#8a94c8'} strokeWidth={on ? 3.5 : 1} strokeDasharray={on ? undefined : '3 3'} />
              <text x={x + mw / 2} y={mY + 8} textAnchor="middle" className="fill-st2" fontSize="14" fontWeight="bold">{`M${i + 1}`}</text>
              <Grid m={m} s={s} x={x + (mw - s * cwM) / 2} y={mY + 18} cw={cwM} ch={chM} fill={on ? '#ffc247' : '#6f86ff'} />
            </g>
          );
        })}
        {C.map((m, i) => {
          const x = 20 + i * (bw + cGap), on = hl.includes(`C${NAMES[i]}`);
          return (
            <g key={i}>
              <rect x={x} y={cY - 8} width={bw} height={s * chM + 38} rx="8" fill="none" stroke={on ? '#ffc247' : '#8a94c8'} strokeWidth={on ? 3.5 : 1} strokeDasharray={on ? undefined : '3 3'} />
              <text x={x + bw / 2} y={cY + 8} textAnchor="middle" className="fill-st2" fontSize="14" fontWeight="bold">{`C${NAMES[i]}`}</text>
              <Grid m={m} s={s} x={x + (bw - s * cwM) / 2} y={cY + 18} cw={cwM} ch={chM} fill={QCOL[i]!} />
            </g>
          );
        })}
        {result && (
          <g>
            <text x={20 + cRow + 36} y={cY + (n * chM) / 2 + 5} textAnchor="end" className="fill-st2" fontSize="18" fontWeight="bold">C</text>
            <Grid m={result} s={n} x={20 + cRow + 46} y={cY - 4} cw={cwM} ch={chM} fill="#35d6a4" />
          </g>
        )}
        <text x="20" y={footY} className="fill-st3" fontSize="14">{`ضرب بلوکی: ${blockMuls} از 7 · روش معمولی: 8${verified === null ? '' : verified ? ' · با ضرب معمولی برابر است ✓' : ' · ✗'}`}</text>
      </svg>
    </div>
  );
}
