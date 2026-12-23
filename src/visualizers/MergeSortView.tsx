import { cell, type MergeNode, type MergeState } from '../algorithms/mergeSort';
import type { Step } from '../algorithms/types';

const W = 640, ROW = 78, TOP = 30, CH = 30;
const fmt = (a: number[]) => `[${a.join(', ')}]`;

// درخت تقسیم مثل اسلاید: هر سطر یک مرحله‌ی تقسیم است و هر گره روی خانه‌های خودش از آرایه‌ی اصلی قرار دارد
export default function MergeSortView({ step }: { step: Step<MergeState> }) {
  const { nodes, active, merge, compares } = step.state;
  const n = nodes[0]!.hi;
  const levels = Math.ceil(Math.log2(Math.max(2, n))) + 1;
  const cw = Math.min(46, Math.floor((W - 24) / n));
  const x0 = (W - n * cw) / 2;
  const nx = (nd: MergeNode, i: number) => x0 + (nd.lo + i) * cw + 2;
  const ny = (nd: MergeNode) => TOP + nd.depth * ROW;
  const height = TOP + levels * ROW + 48;
  const hot = (id: string, i: number) => step.highlight.includes(cell(id, i));
  const fill = (nd: MergeNode, i: number) => (hot(nd.id, i) ? '#ffc247' : nd.done || (merge?.node === nd.id && i < merge.k) ? '#35d6a4' : '#6f86ff');
  const byId = new Map(nodes.map((x) => [x.id, x]));
  const label = `درخت تقسیم؛ ${nodes.map((x) => fmt(x.vals)).join(' ')}`;
  return (
    <div dir="ltr">
      <svg viewBox={`0 0 ${W} ${height}`} className="mx-auto block w-full max-w-[680px]" role="img" aria-label={label}>
        {nodes.filter((x) => x.depth > 0).map((x) => {
          const p = byId.get(x.id.slice(0, -1))!;
          const px = x0 + ((p.lo + p.hi) / 2) * cw, cx = x0 + ((x.lo + x.hi) / 2) * cw;
          return <line key={`e-${x.id}`} x1={px} y1={ny(p) + CH + 4} x2={cx} y2={ny(x) - 4} className="stroke-st-edge" strokeWidth="1.5" />;
        })}
        {nodes.map((nd) => (
          <g key={nd.id}>
            <rect x={x0 + nd.lo * cw} y={ny(nd) - 4} width={(nd.hi - nd.lo) * cw} height={CH + 8} rx="6" fill="none"
              stroke={active === nd.id ? '#ffc247' : undefined} className={active === nd.id ? undefined : 'stroke-st-dash'} strokeWidth={active === nd.id ? 3 : 1.2} strokeDasharray={active === nd.id ? undefined : '4 3'} />
            {nd.vals.map((v, i) => (
              <g key={i}>
                <rect x={nx(nd, i)} y={ny(nd)} width={cw - 4} height={CH} rx="4" fill={fill(nd, i)} />
                <text x={nx(nd, i) + (cw - 4) / 2} y={ny(nd) + 20} textAnchor="middle" fill="#0d1436" fontWeight="bold" fontSize={cw < 32 ? 12 : 14}>{v}</text>
              </g>
            ))}
          </g>
        ))}
        {merge && (() => {
          const p = byId.get(merge.node)!, l = byId.get(merge.node + '0')!, r = byId.get(merge.node + '1')!;
          const mark = (nd: MergeNode, i: number, t: string, dy: number) => (i < nd.vals.length ? <text key={t} x={nx(nd, i) + (cw - 4) / 2} y={ny(nd) + dy} textAnchor="middle" className="fill-st1" fontSize="13" fontWeight="bold">{t}</text> : null);
          return <>{mark(l, merge.i, '▲ i', CH + 18)}{mark(r, merge.j, '▲ j', CH + 18)}{mark(p, merge.k, 'k ▼', -10)}</>;
        })()}
        <text x="12" y={height - 26} className="fill-st2" fontSize="13" fontFamily="ui-monospace, monospace">
          {merge ? `left_half = ${fmt(merge.left)}   right_half = ${fmt(merge.right)}` : '\u00a0'}
        </text>
        <text x="12" y={height - 8} className="fill-st3" fontSize="13" fontFamily="ui-monospace, monospace">
          {merge ? `i = ${merge.i}, j = ${merge.j}, k = ${merge.k}   ·   ` : ''}{`comparisons = ${compares}`}
        </text>
      </svg>
      <p dir="rtl" className="stage-note text-center text-xs text-st3">{'زرد: در حال مقایسه یا نوشتن · سبز: مرتب شده یا در نتیجه نوشته شده · کادر زرد: تابعِ در حال اجرا'}</p>
    </div>
  );
}
