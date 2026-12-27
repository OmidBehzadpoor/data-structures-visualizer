import { slot, type QuickState } from '../algorithms/quickSort';
import type { Item, Step } from '../algorithms/types';
import ArrayBars from './ArrayBars';

const fa = (n: number) => n.toLocaleString('fa-IR');

/** نقش هر خانه در این لحظه؛ صحنه و GIF هر دو از همین استفاده می‌کنند. */
export function quickRoles({ state, highlight }: Step<QuickState>) {
  const { lo, hi, i, j, pivotAt, placed, status, swapping } = state;
  return (_: Item, k: number) => {
    const done = status === 'ok' || placed.includes(k), active = highlight.includes(slot(k));
    const pointers = [i !== null && i >= lo && i === k ? 'i' : '', j === k ? 'j' : ''].filter(Boolean).join(' ');
    const role = active && swapping ? 'swap' : k === pivotAt ? 'pivot' : done ? 'sorted' : active ? 'compare' : i !== null && k >= lo && k <= i ? 'small' : 'bar';
    return {
      role,
      mark: pointers || (k === pivotAt ? 'محور' : done ? '✓' : String(k + 1)), // اندیس‌ها مثل شبه‌کد درس از ۱
      faded: !done && (k < lo || k > hi),
    };
  };
}

const classes = { swap: 'bg-swap', pivot: 'bg-pivot', sorted: 'bg-sorted sorted-stripes', compare: 'bg-compare', small: 'bg-small', bar: 'bg-bar' };
export const quickColors = { swap: '#ff6b81', pivot: '#c58bff', sorted: '#35d6a4', compare: '#ffc247', small: '#4fd1e8', bar: '#6f86ff' };
export const quickHighlightIds = (step: Step<QuickState>) => step.state.items.filter((_, k) => step.highlight.includes(slot(k))).map((x) => x.id);

export const quickLegend: [keyof typeof classes, string][] = [['pivot', 'محور'], ['compare', 'در حال مقایسه (j)'], ['small', 'کوچک‌تر یا مساوی محور (تا i)'], ['swap', '⇄ جابه‌جایی'], ['sorted', '✓ سر جای نهایی']];

/** شمارنده‌ها و بازه‌ی فعال؛ صحنه و GIF هر دو از همین استفاده می‌کنند */
export const quickStats = ({ compares, swaps, depth }: QuickState): [string, string][] => [['مقایسه', fa(compares)], ['جابه‌جایی', fa(swaps)], ['عمق بازگشت', fa(depth)]];
export const quickRange = ({ status, lo, hi }: QuickState): [number, number] | null => (status !== 'ok' && hi > lo ? [lo, hi] : null);

export default function QuickView({ step }: { step: Step<QuickState> }) {
  const { items, lo, hi, status, calls } = step.state;
  const roles = quickRoles(step);
  const levels = [...new Set(calls.map((c) => c.depth))].sort((a, b) => a - b);
  return (
    <div>
      <dl className="mb-3 flex flex-wrap gap-x-6 text-sm text-st3">
        {quickStats(step.state).map(([label, v]) => (
          <div key={label} className="flex items-baseline gap-2"><dt>{label}</dt><dd className="text-xl font-black text-st1">{v}</dd></div>
        ))}
      </dl>
      <ArrayBars items={items} highlight={quickHighlightIds(step)} swapping={step.state.swapping} sorted={0}
        range={quickRange(step.state)}
        tone={(item, k) => { const r = roles(item, k); return { color: classes[r.role as keyof typeof classes], mark: r.mark, faded: r.faded }; }} />
      <ul className="mt-3 flex flex-wrap justify-center gap-x-4 text-xs text-st3">
        {quickLegend.map(([role, t]) => (
          <li key={t} className="flex items-center gap-1.5"><span className={`size-3 rounded-full ${classes[role]}`} />{t}</li>
        ))}
      </ul>
      {levels.length > 0 && (
        <div className="mt-4 border-t border-st-dash pt-3">
          <p className="mb-2 text-center text-xs font-bold text-st3">درخت بازگشت (هر ردیف یک عمق؛ عدد رنگی محورِ همان بازه است)</p>
          <div dir="ltr" className="max-h-56 space-y-1.5 overflow-auto">
            {levels.map((d) => (
              <div key={d} className="flex w-max min-w-full justify-center gap-2">
                {calls.filter((c) => c.depth === d).sort((a, b) => a.lo - b.lo).map((c) => (
                  <span key={c.lo} className={`flex gap-1 rounded-full border px-2 py-0.5 font-mono text-xs ${status !== 'ok' && c.lo === lo && c.hi === hi ? 'border-compare' : 'border-st-dash'}`}>
                    {c.values.map((v, k) => <span key={k} className={k === c.p ? 'rounded-full bg-pivot px-1.5 font-bold text-deep' : 'px-0.5 text-st2'}>{v}</span>)}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
