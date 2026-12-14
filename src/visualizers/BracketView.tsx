import type { BracketState } from '../algorithms/brackets';
import type { Step } from '../algorithms/types';

export default function BracketView({ step }: { step: Step<BracketState> }) {
  const { chars, stack, pairs, status } = step.state;
  const pairOf = (i: number) => pairs.findIndex(([a, b]) => a === i || b === i);
  return (
    <div dir="ltr" className="space-y-4">
      <div className="overflow-x-auto pb-1">
        <ol className="mx-auto flex w-max gap-1" aria-label="عبارت">
          {chars.map(({ id, ch }, i) => {
            const bracket = '([{)]}'.includes(ch);
            const pair = pairOf(i);
            const active = step.highlight.includes(id);
            const style = active ? 'bg-compare text-deep font-bold ring-2 ring-white' : pair >= 0 ? 'bg-sorted text-deep' : bracket ? 'bg-bar text-white' : 'bg-white/10 text-slate-300';
            return (
              <li key={id} className="flex w-8 flex-col items-center text-xs text-slate-300">
                <span className="h-4">{pair >= 0 ? pair + 1 : ''}</span>
                <span className={`grid h-9 w-full place-items-center rounded-md font-mono text-base ${style}`}>{ch === ' ' ? '␣' : ch}</span>
                <span className="font-mono">{i + 1}</span>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="mx-auto w-56 text-center text-sm text-slate-200">
        <p>پشته‌ی محل پرانتزهای باز (بالا = آخرین)</p>
        <ul className="mt-1 flex min-h-10 flex-col-reverse gap-1" aria-label="پشته">
          {stack.length === 0 && <li className="rounded-lg border border-dashed border-white/40 py-1 text-slate-400">خالی</li>}
          {stack.map((x) => <li key={x.pos} className="rounded-lg bg-bar py-1 font-mono text-white">{x.ch} · محل {x.pos + 1}</li>)}
        </ul>
      </div>
      <p className="text-center text-sm font-bold text-slate-100" aria-live="polite">
        {status === 'ok' ? '✓ عبارت درست است' : status === 'error' ? '✗ عبارت نادرست است' : 'در حال بررسی…'}
      </p>
    </div>
  );
}
