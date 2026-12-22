import type { Mat, StrassenState } from '../algorithms/strassen';
import type { Step } from '../algorithms/types';

const W = 720;
const QCOL = ['#9ec5ff', '#ffb3b3', '#b6e6b0', '#ffe08a']; // رنگ بلوک‌ها مثل اسلاید: ۱۱ آبی، ۱۲ قرمز، ۲۱ سبز، ۲۲ زرد
const NAMES = ['11', '12', '21', '22'];
const ink = '#0d1436';

function Grid({ m, s, x, y, cs, fill, hl }: { m: Mat | null; s: number; x: number; y: number; cs: number; fill: string; hl?: boolean }) {
  const rows = m ?? [];
  return (
    <g>
      {Array.from({ length: s }, (_, r) => Array.from({ length: s }, (_, c) => (
        <g key={`${r}-${c}`}>
          <rect x={x + c * cs} y={y + r * cs} width={cs - 2} height={cs - 2} rx="3" fill={m ? fill : 'none'} stroke={hl ? '#ffc247' : m ? 'none'  : '#8a94c8'} strokeWidth={hl ? 3 : 1} strokeDasharray={m ? undefined : '3 3'} />
          {m && <text x={x + c * cs + (cs - 2) / 2} y={y + r * cs + cs / 2 + 4} textAnchor="middle" fill={ink} fontWeight="bold" fontSize={cs < 26 ? 11 : 13}>{rows[r]![c]}</text>}
        </g>
      )))}
    </g>
  );
}

// ماتریس کامل با چهار بلوک رنگی
function Quad({ m, name, x, y, cs, hl }: { m: Mat; name: 'A' | 'B'; x: number; y: number; cs: number; hl: string[] }) {
  const n = m.length, s = n / 2;
  return (
    <g>
      <text x={x - 6} y={y + (n * cs) / 2 + 5} textAnchor="end" className="fill-st2" fontSize="18" fontWeight="bold">{name}</text>
      {m.map((row, r) => row.map((v, c) => {
        const q = (r >= s ? 2 : 0) + (c >= s ? 1 : 0);
        return (
          <g key={`${r}-${c}`}>
            <rect x={x + c * cs} y={y + r * cs} width={cs - 2} height={cs - 2} rx="3" fill={QCOL[q]} />
            <text x={x + c * cs + (cs - 2) / 2} y={y + r * cs + cs / 2 + 4} textAnchor="middle" fill={ink} fontWeight="bold" fontSize="13">{v}</text>
          </g>
        );
      }))}
      {[0, 1, 2, 3].map((q) => {
        const on = hl.includes(`${name}${NAMES[q]}`);
        return <rect key={q} x={x + (q % 2) * s * cs - 2} y={y + Math.floor(q / 2) * s * cs - 2} width={s * cs + 2} height={s * cs + 2} rx="5" fill="none" stroke={on ? '#ffc247' : '#8a94c8'} strokeWidth={on ? 3.5 : 1} strokeDasharray={on ? undefined : '3 3'} />;
      })}
      {[0, 1, 2, 3].map((q) => <text key={`t${q}`} x={x + (q % 2) * s * cs + 2} y={y + Math.floor(q / 2) * s * cs - 6 + (q >= 2 ? s * cs + 12 : 0)} className="fill-st3" fontSize="10">{`${name}${NAMES[q]}`}</text>)}
    </g>
  );
}

export default function StrassenView({ step }: { step: Step<StrassenState> }) {
  const { n, A, B, M, C, result, blockMuls, verified } = step.state;
  const hl = step.highlight;
  const cs = n === 2 ? 40 : 30, s = n / 2, bs = n === 2 ? 34 : 28;
  const ax = 40, bx = ax + n * cs + 90, ry = 38;
  const mY = ry + n * cs + 40, mW = 98, mX = (W - 7 * mW) / 2;
  const cY = mY + s * bs + 70;
  return (
    <div dir="ltr">
      <svg viewBox={`0 0 ${W} ${cY + 40 + (n === 2 ? 70 : 110)}`} className="mx-auto block w-full max-w-[740px]" role="img"
        aria-label={`ضرب ${n}×${n} با استراسن؛ ${blockMuls} ضرب بلوکی انجام شده${result ? '؛ نتیجه محاسبه شد' : ''}`}>
        <Quad m={A} name="A" x={ax} y={ry} cs={cs} hl={hl} />
        <Quad m={B} name="B" x={bx} y={ry} cs={cs} hl={hl} />
        <text x={bx + n * cs + 40} y={ry + (n * cs) / 2 + 5} className="fill-st3" fontSize="13">{`n = ${n}`}</text>
        {M.map((m, i) => {
          const x = mX + i * mW, on = hl.includes(`M${i + 1}`);
          return (
            <g key={i}>
              <rect x={x} y={mY - 8} width={mW - 8} height={s * bs + 38} rx="8" fill="none" stroke={on ? '#ffc247' : '#8a94c8'} strokeWidth={on ? 3.5 : 1} strokeDasharray={on ? undefined : '3 3'} />
              <text x={x + (mW - 8) / 2} y={mY + 8} textAnchor="middle" className="fill-st2" fontSize="14" fontWeight="bold">{`M${i + 1}`}</text>
              <Grid m={m} s={s} x={x + (mW - 8 - s * bs) / 2} y={mY + 18} cs={bs} fill={on ? '#ffc247' : '#6f86ff'} />
            </g>
          );
        })}
        {C.map((m, i) => {
          const bw = 120, x = 40 + i * (bw + 16), on = hl.includes(`C${NAMES[i]}`);
          return (
            <g key={i}>
              <rect x={x} y={cY - 8} width={bw} height={s * bs + 38} rx="8" fill="none" stroke={on ? '#ffc247' : '#8a94c8'} strokeWidth={on ? 3.5 : 1} strokeDasharray={on ? undefined : '3 3'} />
              <text x={x + bw / 2} y={cY + 8} textAnchor="middle" className="fill-st2" fontSize="14" fontWeight="bold">{`C${NAMES[i]}`}</text>
              <Grid m={m} s={s} x={x + (bw - s * bs) / 2} y={cY + 18} cs={bs} fill={QCOL[i]!} />
            </g>
          );
        })}
        {result && (
          <g>
            <text x={600 - 6} y={cY + (n * cs) / 2 + 5} textAnchor="end" className="fill-st2" fontSize="18" fontWeight="bold">C</text>
            <Grid m={result} s={n} x={600} y={cY - 4} cs={n === 2 ? 36 : 28} fill="#35d6a4" />
          </g>
        )}
        <text x="20" y={cY + s * bs + 60} className="fill-st3" fontSize="14">{`ضرب بلوکی: ${blockMuls} از 7 · روش معمولی: 8${verified === null ? '' : verified ? ' · با ضرب معمولی برابر است ✓' : ' · ✗'}`}</text>
      </svg>
    </div>
  );
}
