import { useMemo, useState } from 'react';
import { bubbleSortSteps } from '../algorithms/bubbleSort';
import { insertionSteps, selectionSteps } from '../algorithms/sorts';
import Player from '../player/Player';
import { usePlayer } from '../player/usePlayer';
import ArrayBars from '../visualizers/ArrayBars';

const cases = { average: 'حالت میانگین', sorted: 'حالت مرتب', reversed: 'حالت مرتب معکوس' };
type Case = keyof typeof cases;
const data = (n: number, c: Case) => {
  // ترتیب شبه‌تصادفی ثابت تا نمودار هر بار یکسان باشد
  const a = Array.from({ length: n }, (_, i) => ((i * 37 + 11) % 101) + 1);
  if (c === 'average') return a;
  a.sort((x, y) => x - y);
  return c === 'sorted' ? a : a.reverse();
};
const algorithms = [
  { name: 'حبابی', color: '#35d6a4', run: (v: number[]) => bubbleSortSteps(v, false).map((s) => ({ ...s, count: s.state.comparisons })) },
  { name: 'درجی', color: '#ff6b81', run: (v: number[]) => insertionSteps(v).map((s) => ({ ...s, count: s.state.stats[0]![1] })) },
  { name: 'انتخابی', color: '#6f86ff', run: (v: number[]) => selectionSteps(v).map((s) => ({ ...s, count: s.state.stats[0]![1] })) },
];
const sizes = [10, 20, 30, 40, 50, 60];

function Race({ kind }: { kind: Case }) {
  const runs = useMemo(() => algorithms.map((a) => a.run(data(12, kind))), [kind]);
  const player = usePlayer(Math.max(...runs.map((r) => r.length)));
  return (
    <>
      <div className="grid gap-3 lg:grid-cols-3">
        {runs.map((r, i) => {
          const step = r[Math.min(player.index, r.length - 1)]!;
          return (
            <div key={i} className="stage min-w-0 rounded-2xl p-3 text-center text-slate-100">
              <b>{algorithms[i]!.name}</b>
              <p className="text-sm">مقایسه: {step.count.toLocaleString('fa-IR')} {player.index >= r.length - 1 && '· تمام شد ✓'}</p>
              <ArrayBars compact items={step.state.items} highlight={step.highlight} sorted={step.state.sorted} />
            </div>
          );
        })}
      </div>
      <Player player={player} />
    </>
  );
}

export default function ComparePage() {
  const [kind, setKind] = useState<Case>('average');
  const lines = useMemo(() => algorithms.map((a) => sizes.map((n) => a.run(data(n, kind)).at(-1)!.count)), [kind]);
  const max = (60 * 59) / 2;
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-black sm:text-5xl">مقایسه‌ی الگوریتم‌های مرتب‌سازی</h1>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(cases) as Case[]).map((c) => (
          <button key={c} aria-pressed={kind === c} onClick={() => setKind(c)} className={`rounded-full border border-line px-4 py-1 ${kind === c ? 'bg-brand font-bold text-bg' : 'bg-panel'}`}>{cases[c]}</button>
        ))}
      </div>
      <section className="space-y-4 rounded-3xl border border-line bg-panel p-4">
        <h2 className="text-xl font-bold">مسابقه‌ی زنده</h2>
        <Race key={kind} kind={kind} />
      </section>
      <section className="space-y-3 rounded-3xl border border-line bg-panel p-4">
        <h2 className="text-xl font-bold">تعداد مقایسه‌ها بر حسب اندازه‌ی آرایه</h2>
        <p className="text-sm text-muted">تعداد مقایسه‌های حبابی (ساده) و انتخابی همیشه برابر است: n(n−1)/2</p>
        <div className="grid gap-3 md:grid-cols-3">
          {lines.map((l, i) => (
            <figure key={i} className="stage rounded-2xl p-2 text-center text-slate-100">
              <figcaption className="font-bold" style={{ color: algorithms[i]!.color }}>{algorithms[i]!.name}</figcaption>
              <svg style={{ direction: 'ltr' }} viewBox="0 0 300 240" className="w-full" role="img" aria-label={`${algorithms[i]!.name}: ${l.join('، ')}`}>
                <polyline fill="none" stroke={algorithms[i]!.color} strokeWidth="4" points={l.map((v, j) => `${30 + j * 48},${200 - (v / max) * 170}`).join(' ')} />
                {l.map((v, j) => (
                  <g key={j} fill="#fff" fontSize="11" textAnchor="middle">
                    <circle cx={30 + j * 48} cy={200 - (v / max) * 170} r="4" />
                    <text x={30 + j * 48} y={190 - (v / max) * 170}>{v}</text>
                    <text x={30 + j * 48} y="228">{sizes[j]}</text>
                  </g>
                ))}
              </svg>
            </figure>
          ))}
        </div>
        <table dir="ltr" className="w-full text-center">
          <thead><tr><th>n</th>{sizes.map((n) => <th key={n}>{n}</th>)}</tr></thead>
          <tbody>{lines.map((l, i) => (
            <tr key={i}><th style={{ color: algorithms[i]!.color }}>{algorithms[i]!.name}</th>{l.map((v, j) => <td key={j}>{v}</td>)}</tr>
          ))}</tbody>
        </table>
      </section>
    </div>
  );
}
