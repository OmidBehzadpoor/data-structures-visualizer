import type { Step } from './types';
export type Op = 'build' | 'insert' | 'extract' | 'increase' | 'sort';
export type Kind = 'max' | 'min';
export type HeapState = { a: number[]; size: number };

/** متن‌های هر نوع هرم؛ نسخه‌ی کمینه همان الگوریتم درس با مقایسه‌های معکوس است. */
const words = (kind: Kind) => (kind === 'max'
  ? { U: 'MAX', best: 'largest', gt: '>', worse: '<', inf: '-∞', key: 'INCREASE', cmpKey: '<', keyErr: 'smaller', ext: 'max', fa: 'بیشینه', faBest: 'بزرگ‌ترین', faBig: 'بزرگ‌تر' }
  : { U: 'MIN', best: 'smallest', gt: '<', worse: '>', inf: '+∞', key: 'DECREASE', cmpKey: '>', keyErr: 'larger', ext: 'min', fa: 'کمینه', faBest: 'کوچک‌ترین', faBig: 'کوچک‌تر' });

export function codeFor(kind: Kind): Record<Op, string> {
  const w = words(kind);
  const heapify = `${w.U}-HEAPIFY(A, i, n)\n  l ← LEFT(i)\n  r ← RIGHT(i)\n  if l ≤ n and A[l] ${w.gt} A[i]\n    then ${w.best} ← l\n    else ${w.best} ← i\n  if r ≤ n and A[r] ${w.gt} A[${w.best}]\n    then ${w.best} ← r\n  if ${w.best} ≠ i\n    then exchange A[i] ↔ A[${w.best}]\n      ${w.U}-HEAPIFY(A, ${w.best}, n)`;
  const keyFn = `HEAP-${w.key}-KEY(A, i, key)\n  if key ${w.cmpKey} A[i]\n    then error “new key is ${w.keyErr} than current key”\n  A[i] ← key\n  while i > 1 and A[PARENT(i)] ${w.worse} A[i]\n    do exchange A[i] ↔ A[PARENT(i)]\n      i ← PARENT(i)`;
  return {
    build: `BUILD-${w.U}-HEAP(A)\n  n = length[A]\n  for i ← ⌊n/2⌋ downto 1\n    do ${w.U}-HEAPIFY(A, i, n)\n\n${heapify}`,
    sort: `HEAPSORT(A)\n  BUILD-${w.U}-HEAP(A)\n  for i ← length[A] downto 2\n    do swap A[1] ↔ A[i]\n      ${w.U}-HEAPIFY(A, 1, i - 1)\n\n${heapify}`,
    extract: `HEAP-EXTRACT-${w.U}(A, n)\n  if n < 1\n    then error “heap underflow”\n  ${w.ext} ← A[1]\n  A[1] ← A[n]\n  ${w.U}-HEAPIFY(A, 1, n-1)\n  return ${w.ext}\n\n${heapify}`,
    insert: `${w.U}-HEAP-INSERT(A, key, n)\n  heap-size[A] ← n + 1\n  A[n + 1] ← ${w.inf}\n  HEAP-${w.key}-KEY(A, n + 1, key)\n\n${keyFn}`,
    increase: keyFn,
  };
}
export const heapCode = codeFor('max');

/** اندیس‌ها مانند درس از ۱؛ highlight شناسه‌ی خانه‌هاست. */
export function heapSteps(input: number[], op: Op, key = 0, at = 1, kind: Kind = 'max'): Step<HeapState>[] {
  const w = words(kind);
  const better = (x: number, y: number) => (kind === 'max' ? x > y : x < y);
  const a = [...input];
  let size = a.length;
  const steps: Step<HeapState>[] = [];
  let record = true;
  const code = codeFor(kind)[op].split('\n');
  const line = (text: string) => code.findIndex((l) => l.includes(text)) + 1;
  const add = (text: string, message: string, ...hl: number[]) => {
    if (record) steps.push({ state: { a: [...a], size }, highlight: hl.map(String), codeLine: line(text), message });
  };
  const swap = (i: number, j: number) => { [a[i - 1], a[j - 1]] = [a[j - 1]!, a[i - 1]!]; };
  const down = (i: number, n: number) => {
    const l = 2 * i, r = l + 1;
    let best = l <= n && better(a[l - 1]!, a[i - 1]!) ? l : i;
    if (r <= n && better(a[r - 1]!, a[best - 1]!)) best = r;
    add(`if ${w.best} ≠ i`, `${w.U}-HEAPIFY در خانه‌ی ${i}: ${w.faBest} در خانه‌ی ${best} است.`, i, best);
    if (best === i) return;
    swap(i, best);
    add(`exchange A[i] ↔ A[${w.best}]`, `خانه‌های ${i} و ${best} جابه‌جا شدند.`, i, best);
    down(best, n);
  };
  const up = (i: number, k: number) => {
    a[i - 1] = k;
    add('A[i] ← key', `کلید خانه‌ی ${i} برابر ${k} شد.`, i);
    while (i > 1 && better(a[i - 1]!, a[(i >> 1) - 1]!)) {
      swap(i, i >> 1);
      add('A[i] ↔ A[PARENT', `${k} از پدر ${w.faBig} است؛ خانه‌های ${i} و ${i >> 1} جابه‌جا شدند.`, i, i >> 1);
      i >>= 1;
    }
  };
  const build = () => { for (let i = size >> 1; i >= 1; i--) down(i, size); };

  if (op === 'insert' || op === 'extract' || op === 'increase') { record = false; build(); record = true; }
  add(code[0]!, op === 'build' || op === 'sort' ? 'آرایه‌ی ورودی.' : `ابتدا از داده‌ی شما هرم ${w.fa} ساخته شد.`);
  if (op === 'build') build();
  if (op === 'sort') {
    build();
    for (let i = size; i >= 2; i--) {
      swap(1, i); size = i - 1;
      add('swap A[1]', `${w.fa} به جای نهایی خود (خانه‌ی ${i}) رفت.`, 1, i);
      down(1, size);
    }
    size = 0;
    if (record) steps.push({ state: { a: [...a], size }, highlight: [], codeLine: code.length, message: 'مرتب‌سازی تمام شد: همه‌ی خانه‌ها در جای نهایی خود (سبز) هستند.' });
  }
  if (op === 'extract') {
    if (size < 1) { add('underflow', 'هرم خالی است (heap underflow).'); return steps; }
    const top = a[0]!;
    a[0] = a[size - 1]!; a.pop(); size--;
    add('A[1] ← A[n]', `${w.fa} ${top} برداشته شد و آخرین عنصر به ریشه رفت.`, 1);
    down(1, size);
  }
  if (op === 'insert') {
    a.push(kind === 'max' ? -Infinity : Infinity); size++;
    add(`A[n + 1] ← ${w.inf}`, `یک خانه با کلید ${w.inf.replace('-', '−')} به آخر هرم اضافه شد.`, size);
    up(size, key);
  }
  if (op === 'increase') {
    const wrong = at < 1 || at > size || (kind === 'max' ? key < a[at - 1]! : key > a[at - 1]!);
    if (wrong) { add('then error', `خطا: اندیس نامعتبر است یا کلید جدید از کلید فعلی ${kind === 'max' ? 'کوچک‌تر' : 'بزرگ‌تر'} است.`); return steps; }
    up(at, key);
  }
  add(code[0]!, 'پایان.');
  return steps;
}
