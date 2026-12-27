import { recorder } from './recorder';
import type { Item } from './types';

/** first: روش درس (محور اولین عنصر) · random: محور تصادفی درس · last: محور آخر · median: خارج از درس */
export type Pivot = 'first' | 'random' | 'last' | 'median';

export type QuickTag = 'sort' | 'if' | 'call' | 'left' | 'right' | 'partition' | 'choose' | 'choose2' | 'pivot' | 'init' | 'for' | 'cmp' | 'inc' | 'swap' | 'place' | 'return';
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

/** شبه‌کد درس (اندیس‌ها از ۱)؛ هر خط یک برچسب دارد تا شماره‌ی خط روشن‌شده از خود کد به‌دست بیاید */
export function quickListing(pivot: Pivot): [QuickTag | '', string][] {
  const part = pivot === 'random' ? 'RANDOM-PARTITION' : pivot === 'median' ? 'MEDIAN-PARTITION' : 'PARTITION';
  const head: [QuickTag | '', string][] = [
    ['sort', 'QUICKSORT(A, p, r)'],
    ['if', '  if p < r'],
    ['call', `    then q ← ${part}(A, p, r)`],
    ['left', '      QUICKSORT(A, p, q−1)'],
    ['right', '      QUICKSORT(A, q+1, r)'],
    ['', ''],
    ['partition', `${part}(A, p, q)          // A[p..q]`],
  ];
  if (pivot === 'last') return [...head,
    ['pivot', '  x ← A[q]                    // pivot = A[q]'],
    ['init', '  i ← p − 1'],
    ['for', '  for j ← p to q−1'],
    ['cmp', '    do if A[j] ≤ x'],
    ['inc', '         then i ← i + 1'],
    ['swap', '              swap A[i] ↔ A[j]'],
    ['place', '  swap A[i+1] ↔ A[q]          // final place of pivot!'],
    ['return', '  return i + 1'],
  ];
  const choose: [QuickTag, string][] = pivot === 'random'
    ? [['choose', '  k ← random-number(p..q)'], ['choose2', '  swap A[p] ↔ A[k]']]
    : pivot === 'median' ? [['choose', '  k ← median of A[p], A[⌊(p+q)/2⌋], A[q]'], ['choose2', '  swap A[p] ↔ A[k]']] : [];
  return [...head, ...choose,
    ['pivot', '  x ← A[p]                    // pivot = A[p]'],
    ['init', '  i ← p'],
    ['for', '  for j ← p+1 to q'],
    ['cmp', '    do if A[j] ≤ x'],
    ['inc', '         then i ← i + 1'],
    ['swap', '              swap A[i] ↔ A[j]'],
    ['place', '  swap A[p] ↔ A[i]            // final place of pivot!'],
    ['return', '  return i'],
  ];
}

export const quickLine = (tag: QuickTag, pivot: Pivot) => quickListing(pivot).findIndex(([t]) => t === tag) + 1;

/** شماره‌ی خانه‌ای که میانه‌ی اول، وسط و آخر بازه در آن است */
const medianAt = (a: number[], lo: number, hi: number) => [lo, Math.floor((lo + hi) / 2), hi].sort((x, y) => a[x]! - a[y]!)[1]!;

export function quickSteps(input: number[], pivot: Pivot, seed = 1) {
  const a = [...input];
  const rand = rng(seed);
  const items: Item[] = a.map((value, k) => ({ id: `item-${k}`, value }));
  const s: QuickState = { a, items, swapping: false, calls: [], lo: 0, hi: a.length - 1, i: null, j: null, pivotAt: null, placed: [], compares: 0, swaps: 0, depth: 0, maxDepth: 0, status: '', output: [] };
  const { steps, push } = recorder<QuickState>();
  const line = (tag: QuickTag) => quickLine(tag, pivot);
  const swap = (x: number, y: number) => { [a[x], a[y]] = [a[y]!, a[x]!]; [items[x], items[y]] = [items[y]!, items[x]!]; s.swaps++; };
  const moved = (tag: QuickTag, message: string, at: number[]) => { s.swapping = true; push(s, line(tag), message, at.map(slot)); s.swapping = false; };
  const part = (lo: number, hi: number) => `[${a.slice(lo, hi + 1).join(', ')}]`;
  const first = pivot !== 'last'; // محور در ابتدای بازه (روش درس) یا انتهای آن

  push(s, line('sort'), `می‌خواهیم ${part(0, a.length - 1)} را با مرتب‌سازی سریع مرتب کنیم: QUICKSORT(A, 1, ${a.length}).`);

  const sort = (lo: number, hi: number, depth: number) => {
    if (lo > hi) return;
    s.lo = lo; s.hi = hi; s.i = null; s.j = null; s.pivotAt = null; s.depth = depth;
    s.maxDepth = Math.max(s.maxDepth, depth);
    if (lo === hi) {
      s.placed.push(lo);
      s.calls.push({ depth, lo, hi, values: [a[lo]!], p: 0 });
      push(s, line('if'), `بازه‌ی ${part(lo, hi)} فقط یک عدد دارد (p < r نیست)؛ سر جای خودش است.`, [slot(lo)]);
      return;
    }
    const call: QuickCall = { depth, lo, hi, values: a.slice(lo, hi + 1), p: null };
    s.calls.push(call);
    push(s, line('call'), `بازه‌ی ${part(lo, hi)} (خانه‌های ${lo + 1} تا ${hi + 1}) را تقسیم‌بندی (partition) می‌کنیم.`);
    if (pivot === 'random' || pivot === 'median') {
      const k = pivot === 'random' ? lo + Math.floor(rand() * (hi - lo + 1)) : medianAt(a, lo, hi);
      const v = a[k]!;
      const why = pivot === 'random' ? `عدد تصادفی k = ${k + 1} است` : `میانه‌ی ${a[lo]}، ${a[Math.floor((lo + hi) / 2)]} و ${a[hi]} برابر ${v} است`;
      swap(lo, k);
      s.pivotAt = lo;
      moved('choose2', `${why}؛ ${v} را به ابتدای بازه می‌بریم تا محور شود.`, lo === k ? [lo] : [lo, k]);
    }
    const x = first ? a[lo]! : a[hi]!;
    s.pivotAt = first ? lo : hi;
    s.i = first ? lo : lo - 1;
    push(s, line('pivot'), `محور x = ${x} است (${first ? 'اولین' : 'آخرین'} عنصر بازه). عددهای کوچک‌تر یا مساوی x را کنار هم در سمت چپ جمع می‌کنیم.`, [slot(s.pivotAt)]);
    for (let j = first ? lo + 1 : lo; j <= (first ? hi : hi - 1); j++) {
      s.j = j; s.compares++;
      const small = a[j]! <= x;
      push(s, line('cmp'), `آیا A[${j + 1}] = ${a[j]} ≤ ${x}؟ ${small ? 'بله' : 'نه، سر جایش می‌ماند'}`, [slot(j), slot(s.pivotAt!)]);
      if (!small) continue;
      s.i = s.i! + 1;
      const u = a[j]!, v = a[s.i]!;
      swap(s.i, j);
      if (s.i === j) push(s, line('swap'), `i یکی جلو رفت؛ ${u} همین حالا در بخش کوچک‌ترهاست.`, [slot(j)]);
      else moved('swap', `i یکی جلو رفت و ${u} با ${v} جابه‌جا شد.`, [s.i, j]);
    }
    const from = first ? lo : hi;
    const at = first ? s.i! : s.i! + 1;
    swap(from, at);
    s.j = null; s.pivotAt = at; s.placed.push(at);
    s.output.push(`${x} → ${at + 1}`);
    call.values = a.slice(lo, hi + 1); call.p = at - lo;
    moved('place', `محور ${x} بین دو گروه قرار گرفت؛ خانه‌ی ${at + 1} جای نهایی آن است.`, at === from ? [at] : [from, at]);
    sort(lo, at - 1, depth + 1);
    sort(at + 1, hi, depth + 1);
  };
  sort(0, a.length - 1, 1);

  s.lo = 0; s.hi = a.length - 1; s.i = null; s.j = null; s.pivotAt = null; s.depth = 0; s.status = 'ok';
  push(s, line('sort'), `مرتب شد: ${part(0, a.length - 1)} با ${s.compares} مقایسه و عمق بازگشت ${s.maxDepth}.`);
  return steps;
}

/** فقط تعداد مقایسه‌ها (بدون ضبط مرحله)، برای جدول مقایسه‌ی حالت‌ها */
export function countCompares(input: number[], pivot: Pivot, seed = 1) {
  const a = [...input], rand = rng(seed);
  const swap = (x: number, y: number) => { [a[x], a[y]] = [a[y]!, a[x]!]; };
  let count = 0;
  const stack: [number, number][] = [[0, a.length - 1]];
  while (stack.length) {
    const [lo, hi] = stack.pop()!;
    if (lo >= hi) continue;
    let at: number;
    if (pivot === 'last') {
      const x = a[hi]!;
      let i = lo - 1;
      for (let j = lo; j < hi; j++) { count++; if (a[j]! <= x) swap(++i, j); }
      swap(i + 1, hi); at = i + 1;
    } else {
      if (pivot === 'random') swap(lo, lo + Math.floor(rand() * (hi - lo + 1)));
      if (pivot === 'median') swap(lo, medianAt(a, lo, hi));
      const x = a[lo]!;
      let i = lo;
      for (let j = lo + 1; j <= hi; j++) { count++; if (a[j]! <= x) swap(++i, j); }
      swap(lo, i); at = i;
    }
    stack.push([at + 1, hi], [lo, at - 1]); // چپ زودتر برداشته می‌شود، مثل نسخه‌ی بازگشتی
  }
  return count;
}
