import { recorder } from './recorder';
import type { Item } from './types';

export type Pivot = 'last' | 'random' | 'median';
/** یک گره از درخت بازگشت: بازه‌ای که partition شده و محور آن */
export type QuickCall = { depth: number; lo: number; hi: number; values: number[]; p: number | null };
export type QuickState = {
  a: number[];
  items: Item[]; // همان a با شناسه‌ی ثابت، تا ستون‌ها هنگام جابه‌جایی واقعاً حرکت کنند
  swapping: boolean;
  calls: QuickCall[];
  lo: number; hi: number; // بازه‌ای که الان مرتب می‌شود
  i: number | null; // مرز «کوچک‌ترها»: خانه‌های lo تا i کوچک‌تر یا مساوی محورند
  j: number | null; // عنصری که بررسی می‌شود
  pivotAt: number | null;
  placed: number[]; // خانه‌هایی که عددشان سر جای نهایی است
  compares: number;
  swaps: number;
  depth: number; // عمق فعلی بازگشت
  maxDepth: number;
  status: '' | 'ok';
  output: string[];
};

export const slot = (i: number) => `s${i}`;

/** عدد تصادفی تکرارپذیر، تا عقب و جلو رفتن در مرحله‌ها همیشه همان اجرا را نشان بدهد */
export function rng(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/** شماره‌ی خط در کدِ نمایش‌داده‌شده؛ نسخه‌ی تصادفی دو خط import و دو خط انتخاب محور بیشتر دارد */
export const quickLine = (base: number, pivot: Pivot) => base + (pivot === 'random' ? (base > 7 ? 4 : 2) : pivot === 'median' && base > 7 ? 3 : 0);

/** شماره‌ی خانه‌ای که میانه‌ی اول، وسط و آخر بازه در آن است */
const medianAt = (a: number[], lo: number, hi: number) => [lo, Math.floor((lo + hi) / 2), hi].sort((x, y) => a[x]! - a[y]!)[1]!;

export function quickSteps(input: number[], pivot: Pivot, seed = 1) {
  const a = [...input];
  const rand = rng(seed);
  const items: Item[] = a.map((value, k) => ({ id: `item-${k}`, value }));
  const s: QuickState = { a, items, swapping: false, calls: [], lo: 0, hi: a.length - 1, i: null, j: null, pivotAt: null, placed: [], compares: 0, swaps: 0, depth: 0, maxDepth: 0, status: '', output: [] };
  const { steps, push } = recorder<QuickState>();
  const line = (n: number) => quickLine(n, pivot);
  const swap = (x: number, y: number) => { [a[x], a[y]] = [a[y]!, a[x]!]; [items[x], items[y]] = [items[y]!, items[x]!]; s.swaps++; };
  const moved = (lineNo: number, message: string, at: number[]) => { s.swapping = true; push(s, lineNo, message, at.map(slot)); s.swapping = false; };
  const part = (lo: number, hi: number) => `[${a.slice(lo, hi + 1).join(', ')}]`;

  push(s, line(1), `می‌خواهیم ${part(0, a.length - 1)} را با مرتب‌سازی سریع مرتب کنیم.`);

  const sort = (lo: number, hi: number, depth: number) => {
    if (lo > hi) return;
    s.lo = lo; s.hi = hi; s.i = null; s.j = null; s.pivotAt = null; s.depth = depth;
    s.maxDepth = Math.max(s.maxDepth, depth);
    if (lo === hi) {
      s.placed.push(lo);
      s.calls.push({ depth, lo, hi, values: [a[lo]!], p: 0 });
      push(s, line(2), `بازه‌ی ${part(lo, hi)} فقط یک عدد دارد و سر جای خودش است.`, [slot(lo)]);
      return;
    }
    const call: QuickCall = { depth, lo, hi, values: a.slice(lo, hi + 1), p: null };
    s.calls.push(call);
    push(s, line(3), `بازه‌ی ${part(lo, hi)} را تقسیم‌بندی (partition) می‌کنیم.`);
    if (pivot === 'median') {
      const m = medianAt(a, lo, hi), v = a[m]!;
      const three = `${a[lo]}، ${a[Math.floor((lo + hi) / 2)]} و ${a[hi]}`;
      swap(m, hi);
      s.pivotAt = hi;
      moved(quickLine(7, pivot) + 3, `میانه‌ی ${three} برابر ${v} است؛ آن را محور می‌کنیم و به آخر بازه می‌بریم.`, [m, hi]);
    }
    if (pivot === 'random') {
      const r = lo + Math.floor(rand() * (hi - lo + 1));
      const v = a[r]!;
      swap(r, hi);
      s.pivotAt = hi;
      moved(quickLine(7, pivot) + 2, `محور تصادفی: ${v} انتخاب شد و به آخر بازه رفت.`, [r, hi]);
    }
    const p = a[hi]!;
    s.pivotAt = hi; s.i = lo - 1;
    push(s, line(8), `محور (pivot) برابر ${p} است. عددهای کوچک‌تر یا مساوی را به سمت چپ می‌بریم.`, [slot(hi)]);
    for (let j = lo; j < hi; j++) {
      s.j = j; s.compares++;
      const small = a[j]! <= p;
      push(s, line(11), `آیا ${a[j]} ≤ ${p}؟ ${small ? 'بله' : 'نه، سر جایش می‌ماند'}`, [slot(j), slot(hi)]);
      if (!small) continue;
      s.i = s.i! + 1;
      const x = a[j]!, y = a[s.i]!;
      swap(s.i, j);
      if (s.i === j) push(s, line(13), `مرز جلو رفت؛ ${x} همین حالا سمت کوچک‌ترهاست.`, [slot(j)]);
      else moved(line(13), `مرز جلو رفت و ${x} با ${y} جابه‌جا شد.`, [s.i, j]);
    }
    const at = s.i! + 1;
    swap(at, hi);
    s.j = null; s.pivotAt = at; s.placed.push(at);
    s.output.push(`${p} → ${at}`);
    call.values = a.slice(lo, hi + 1); call.p = at - lo;
    moved(line(14), `محور ${p} بین دو گروه قرار گرفت؛ خانه‌ی ${at} جای نهایی آن است.`, at === hi ? [at] : [at, hi]);
    sort(lo, at - 1, depth + 1);
    sort(at + 1, hi, depth + 1);
  };
  sort(0, a.length - 1, 1);

  s.lo = 0; s.hi = a.length - 1; s.i = null; s.j = null; s.pivotAt = null; s.depth = 0; s.status = 'ok';
  push(s, line(5), `مرتب شد: ${part(0, a.length - 1)} با ${s.compares} مقایسه و عمق بازگشت ${s.maxDepth}.`);
  return steps;
}

/** فقط تعداد مقایسه‌ها (بدون ضبط مرحله)، برای جدول مقایسه‌ی حالت‌ها */
export function countCompares(input: number[], pivot: Pivot, seed = 1) {
  const a = [...input], rand = rng(seed);
  let count = 0;
  const stack: [number, number][] = [[0, a.length - 1]];
  while (stack.length) {
    const [lo, hi] = stack.pop()!;
    if (lo >= hi) continue;
    if (pivot !== 'last') { const r = pivot === 'random' ? lo + Math.floor(rand() * (hi - lo + 1)) : medianAt(a, lo, hi); [a[r], a[hi]] = [a[hi]!, a[r]!]; }
    const p = a[hi]!;
    let i = lo - 1;
    for (let j = lo; j < hi; j++) { count++; if (a[j]! <= p) { i++; [a[i], a[j]] = [a[j]!, a[i]!]; } }
    [a[i + 1], a[hi]] = [a[hi]!, a[i + 1]!];
    stack.push([i + 2, hi], [lo, i]); // چپ زودتر برداشته می‌شود، مثل نسخه‌ی بازگشتی
  }
  return count;
}
