import type { Item, Step } from './types';

export type SortState = {
  items: Item[];
  sorted: number;
  moving: boolean;
  stats: [string, number][];
  printed: string[];
  count: number[] | null;
};

const make = (values: number[]): Item[] => values.map((value, i) => ({ id: `item-${i}`, value }));
const row = (a: number[]) => `[${a.join(', ')}]`;

function recorder() {
  const steps: Step<SortState>[] = [];
  const push = (s: SortState, codeLine: number, message: string, highlight: string[] = []) =>
    steps.push({ state: structuredClone(s), highlight, codeLine, message });
  return { steps, push };
}

export function insertionSteps(values: number[]) {
  const a = make(values);
  const { steps, push } = recorder();
  const s: SortState = { items: a, sorted: 0, moving: false, stats: [['مقایسه', 0], ['انتقال', 0]], printed: [], count: null };
  push(s, 1, 'آرایه آماده است.');
  for (let k = 1; k < a.length; k += 1) {
    const item = a[k]!;
    let i = k;
    s.sorted = 0;
    s.moving = false;
    push(s, 3, `عنصر ${item.value} برای درج برداشته شد.`, [item.id]);
    while (i > 0) {
      const prev = a[i - 1]!;
      s.stats[0]![1] += 1;
      s.moving = false;
      push(s, 5, `آیا ${prev.value} از ${item.value} بزرگ‌تر است؟`, [prev.id, item.id]);
      if (!(prev.value > item.value)) break;
      a[i] = prev;
      a[i - 1] = item; // جای خالی همراه عنصر برداشته‌شده نشان داده می‌شود
      i -= 1;
      s.stats[1]![1] += 1;
      s.moving = true;
      push(s, 6, `${prev.value} یک خانه به راست رفت.`, [item.id, prev.id]);
    }
    s.moving = false;
    push(s, 8, `${item.value} در جای خود قرار گرفت.`, [item.id]);
    s.printed.push(row(a.map((x) => x.value)));
    push(s, 9, 'آرایه چاپ شد.');
  }
  s.sorted = a.length;
  s.printed.push(row(a.map((x) => x.value)));
  push(s, 10, 'مرتب‌سازی تمام شد.');
  return steps;
}

export function selectionSteps(values: number[]) {
  const a = make(values);
  const { steps, push } = recorder();
  const s: SortState = { items: a, sorted: 0, moving: false, stats: [['مقایسه', 0], ['جابه‌جایی', 0]], printed: [], count: null };
  push(s, 2, 'آرایه آماده است.');
  for (let i = 0; i < a.length - 1; i += 1) {
    let index = i;
    s.moving = false;
    push(s, 5, `کمترین عنصر باقیمانده فعلاً ${a[i]!.value} است.`, [a[i]!.id]);
    for (let j = i + 1; j < a.length; j += 1) {
      s.stats[0]![1] += 1;
      push(s, 7, `مقایسه‌ی ${a[index]!.value} (کمترین) با ${a[j]!.value}`, [a[index]!.id, a[j]!.id]);
      if (a[index]!.value > a[j]!.value) {
        index = j;
        push(s, 8, `کمترین جدید: ${a[j]!.value}`, [a[j]!.id]);
      }
    }
    const x = a[i]!;
    const y = a[index]!;
    a[i] = y;
    a[index] = x;
    s.stats[1]![1] += 1; // مطابق کد، حتی اگر دو خانه یکی باشند
    s.sorted = i + 1;
    s.moving = true;
    push(s, 9, `${y.value} به خانه‌ی ${i} رفت.`, x === y ? [y.id] : [y.id, x.id]);
  }
  s.sorted = a.length;
  s.moving = false;
  push(s, 10, 'مرتب‌سازی تمام شد.');
  return steps;
}

export function countingSteps(values: number[]) {
  const input = make(values);
  const { steps, push } = recorder();
  const m = Math.max(0, ...values);
  const count = Array<number>(m + 1).fill(0);
  const s: SortState = { items: input, sorted: 0, moving: false, stats: [['بزرگ‌ترین عنصر (m)', m]], printed: [], count };
  push(s, 3, 'آرایه‌ی Count با صفر ساخته شد.');
  for (const x of input) {
    count[x.value]! += 1;
    push(s, 5, `یک ${x.value} شمرده شد.`, [x.id]);
  }
  s.printed.push(row(count));
  push(s, 6, 'تعداد تکرار هر عدد به دست آمد.');
  const out: Item[] = [];
  s.items = out;
  push(s, 7, 'آرایه‌ی A خالی شد تا دوباره ساخته شود.');
  for (let i = 0; i <= m; i += 1) {
    const same = input.filter((x) => x.value === i);
    out.push(...same);
    s.sorted = out.length;
    push(s, 9, `عدد ${i} به تعداد ${count[i]} بار اضافه شد.`, same.map((x) => x.id));
  }
  s.printed.push(row(out.map((x) => x.value)));
  push(s, 10, 'مرتب‌سازی تمام شد.');
  return steps;
}
