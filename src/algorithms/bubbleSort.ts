import type { Item, Step } from './types';

export type BubbleState = {
  items: Item[];
  action: 'start' | 'pass' | 'compare' | 'swap' | 'passEnd' | 'done';
  sorted: number; // چند خانه‌ی ابتدایی در جای نهایی‌اند
  pass: number;
  comparisons: number;
  swaps: number;
  printed: number[][]; // خروجی‌های print(A) تا این لحظه
};

export function bubbleSortSteps(values: number[], improved: boolean): Step<BubbleState>[] {
  const items: Item[] = values.map((value, i) => ({ id: `item-${i}`, value }));
  const n = items.length;
  const line = improved
    ? { start: 1, pass: 4, compare: 7, swap: 8, stop: 11, print: 12 }
    : { start: 1, pass: 3, compare: 5, swap: 6, stop: 7, print: 7 };
  const steps: Step<BubbleState>[] = [];
  const printed: number[][] = improved ? [[...values]] : [];
  let sorted = 0;
  let pass = 0;
  let comparisons = 0;
  let swaps = 0;

  const push = (action: BubbleState['action'], codeLine: number, message: string, highlight: string[] = []) => {
    steps.push({
      state: {
        items: items.map((item) => ({ ...item })),
        action, sorted, pass, comparisons, swaps,
        printed: printed.map((row) => [...row]),
      },
      highlight, codeLine, message,
    });
  };

  push('start', line.start, 'آرایه آماده است. دکمه‌ی پخش را بزنید.');
  let last = line.print;

  for (let i = 0; i < n - 1; i += 1) {
    pass = i + 1;
    let found = false;
    push('pass', line.pass, `دور ${pass}: حباب‌گیری از انتهای لیست شروع می‌شود.`);
    for (let j = n - 1; j > i; j -= 1) {
      const prev = items[j - 1]!;
      const curr = items[j]!;
      comparisons += 1;
      push('compare', line.compare, `آیا ${curr.value} از عدد قبل خود (${prev.value}) کوچک‌تر است؟`, [prev.id, curr.id]);
      if (curr.value < prev.value) {
        items[j - 1] = curr;
        items[j] = prev;
        found = true;
        swaps += 1;
        push('swap', line.swap, `بله؛ جای ${curr.value} و ${prev.value} عوض شد.`, [curr.id, prev.id]);
      }
    }
    if (improved && !found) {
      sorted = n;
      last = line.stop;
      push('passEnd', line.stop, 'در این دور حبابی پیدا نشد؛ اجرای الگوریتم متوقف می‌شود.');
      break;
    }
    sorted = i + 1 === n - 1 ? n : i + 1;
    printed.push(items.map((item) => item.value));
    push('passEnd', line.print, `پایان دور ${pass}.`);
  }

  sorted = n;
  push('done', last, 'مرتب‌سازی تمام شد.');
  return steps;
}
