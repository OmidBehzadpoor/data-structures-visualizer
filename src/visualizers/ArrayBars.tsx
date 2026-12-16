import { motion } from 'motion/react';
import { useEffect, useRef } from 'react';
import type { Item } from '../algorithms/types';

type Props = {
  items: Item[];
  highlight: string[];
  swapping?: boolean;
  sorted: number;
  compact?: boolean;
};

export default function ArrayBars({ items, highlight, swapping = false, sorted, compact = false }: Props) {
  const n = items.length;
  const values = items.map((i) => i.value);
  const min = Math.min(...values);
  const span = Math.max(...values) - min || 1;
  const slot = n ? 100 / n : 100;
  const first = items.findIndex((i) => highlight.includes(i.id));
  const marks = items.flatMap((it, i) => (highlight.includes(it.id) ? [i] : []));
  const adjacent = marks.length === 2 && marks[1]! - marks[0]! === 1;
  const lenses = adjacent ? [[marks[0]!, 2]] : marks.slice(0, 2).map((i) => [i, 1]);
  // ترتیب ثابت در DOM تا انیمیشن جابه‌جایی نرم بماند
  const stable = [...items].sort((a, b) => Number(a.id.slice(5)) - Number(b.id.slice(5)));

  // در صفحه‌ی باریک، کادر دنبال دو عنصر در حال مقایسه می‌رود
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el || first < 0 || el.scrollWidth <= el.clientWidth) return;
    el.scrollTo({ left: ((first + 1) / n) * el.scrollWidth - el.clientWidth / 2, behavior: 'smooth' });
  }, [first, n]);

  return (
    <div ref={box} dir="ltr" className="-mx-3 -my-6 overflow-x-auto px-3 py-6" role="img" aria-label={`آرایه: ${values.join(', ')}`}>
      <div className={`relative mx-auto ${compact ? 'h-44' : 'h-64 sm:h-80'}`}
        style={{ minWidth: n * (compact ? 18 : 26), maxWidth: n * 68 }}>
        {lenses.map(([at, w], k) => (
          <motion.div key={k} className="lens pointer-events-none absolute inset-y-0 z-10 rounded-full" initial={false}
            animate={{ left: `${at! * slot}%`, width: `${w! * slot}%` }}
            transition={{ type: 'spring', stiffness: 260, damping: 28 }} />
        ))}
        {stable.map((item) => {
          const index = items.findIndex((x) => x.id === item.id);
          const active = highlight.includes(item.id);
          const done = index < sorted;
          const color = active ? (swapping ? 'bg-swap' : 'bg-compare') : done ? 'bg-sorted sorted-stripes' : 'bg-bar';
          return (
            <motion.div key={item.id} className="absolute inset-y-0 flex flex-col justify-end px-[2px] pt-3 pb-7"
              style={{ width: `${slot}%` }} initial={false} animate={{ left: `${index * slot}%` }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}>
              <div className="flex h-full flex-col justify-end">
                <span className={`mb-1 text-center font-bold text-st1 ${n > 20 ? 'text-[11px]' : 'text-sm'}`}>{item.value}</span>
                <div className={`rounded-t-full rounded-b-md transition-colors ${color}`}
                  style={{ height: `${14 + (72 * (item.value - min)) / span}%` }} />
              </div>
              <span className="absolute inset-x-0 bottom-1 text-center text-[11px] text-st3">
                {active ? (swapping ? '⇄' : '?') : done ? '✓' : index}
              </span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
