import type { QueueState } from '../algorithms/queue';
import type { Step } from '../algorithms/types';

// آرایه‌ی حلقوی: بعد از آخرین خانه دوباره خانه‌ی ۰ می‌آید.
export default function QueueView({ step }: { step: Step<QueueState> }) {
  const { cells, num, first, maxSize, op } = step.state;
  const tail = (first + num) % maxSize;
  const inQueue = (i: number) => (i - first + maxSize) % maxSize < num;
  return (
    <div dir="ltr" className="space-y-2">
      <p className="text-center text-sm">{op ? <>دستور فعلی: <b dir="ltr" className="font-mono">{op}</b></> : 'دستور فعلی: —'} · num = <b className="text-xl">{num}</b> · first = <b className="text-xl">{first}</b></p>
      <div className="overflow-x-auto pb-2">
        <ol className="mx-auto flex w-max gap-1" aria-label={`صف با ${num} عنصر از ${maxSize} خانه`}>
          {cells.map((value, i) => {
            const active = step.highlight.includes(`cell-${i}`);
            const used = inQueue(i);
            const style = active ? 'bg-compare text-deep font-bold ring-2 ring-white' : used ? 'bg-bar text-white' : 'border border-dashed border-white/40 text-slate-400';
            return (
              <li key={i} className="flex w-16 flex-col items-center gap-1 text-xs text-slate-200">
                <span className="h-4">{num > 0 && i === first ? 'first ▼' : ''}</span>
                <div className={`flex h-12 w-full items-center justify-center rounded-lg px-1 text-sm transition-colors ${style}`}>
                  <span className="truncate font-mono" title={value}>{value}</span>
                </div>
                <span className="font-mono">{i}</span>
                <span className="h-4">{i === tail && num < maxSize ? '▲ tail' : ''}</span>
              </li>
            );
          })}
        </ol>
      </div>
      <p className="text-center text-xs text-slate-300">tail = (num + first) % max_size = {tail} · خانه‌ی بعد از آخرین خانه، دوباره خانه‌ی ۰ است.</p>
    </div>
  );
}
