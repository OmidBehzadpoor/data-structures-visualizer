import type { Step } from '../algorithms/types';
import type { StackState } from '../algorithms/stack';

// پشته‌ی عمودی: خانه‌ی ۰ پایین است. مقدارهای بعد از num مانده‌اند ولی جزو پشته نیستند.
export default function StackView({ step }: { step: Step<StackState> }) {
  const { cells, num, maxSize, op } = step.state;
  const rows = Array.from({ length: maxSize }, (_, i) => maxSize - 1 - i);
  return (
    <div dir="ltr" className="flex flex-col items-center gap-2">
      <p className="text-sm">{op ? <>دستور فعلی: <b dir="ltr" className="font-mono">{op}</b></> : 'دستور فعلی: —'} · num = <b className="text-xl">{num}</b></p>
      <ol className="w-56 space-y-1" aria-label={`پشته با ${num} عنصر از ${maxSize} خانه`}>
        {rows.map((i) => {
          const used = i < num;
          const active = step.highlight.includes(`cell-${i}`);
          const style = active ? 'bg-compare text-deep font-bold ring-2 ring-white' : used ? 'bg-bar text-white' : 'border border-dashed border-white/40 text-slate-400';
          return (
            <li key={i} className="flex items-center gap-2">
              <span className="w-6 text-right font-mono text-xs text-slate-300">{i}</span>
              <div className={`flex h-9 min-w-0 flex-1 items-center justify-between rounded-lg px-3 transition-colors ${style}`}>
                <span className="truncate font-mono" title={cells[i]}>{cells[i]}</span>
                <span className="text-xs">{active ? '●' : used ? '' : 'خالی'}</span>
              </div>
              <span className="w-14 text-xs text-slate-200">{num > 0 && i === num - 1 ? '◀ top' : i === num ? '◀ num' : ''}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
