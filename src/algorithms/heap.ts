import type { Step } from './types';
export type Op = 'build' | 'insert' | 'extract' | 'increase' | 'sort';
export type HeapState = { a: number[]; size: number };

const heapify = `MAX-HEAPIFY(A, i, n)
  l ← LEFT(i)
  r ← RIGHT(i)
  if l ≤ n and A[l] > A[i]
    then largest ← l
    else largest ← i
  if r ≤ n and A[r] > A[largest]
    then largest ← r
  if largest ≠ i
    then exchange A[i] ↔ A[largest]
      MAX-HEAPIFY(A, largest, n)`;
const increase = `HEAP-INCREASE-KEY(A, i, key)
  if key < A[i]
    then error “new key is smaller than current key”
  A[i] ← key
  while i > 1 and A[PARENT(i)] < A[i]
    do exchange A[i] ↔ A[PARENT(i)]
      i ← PARENT(i)`;
export const heapCode: Record<Op, string> = {
  build: `BUILD-MAX-HEAP(A)
  n = length[A]
  for i ← ⌊n/2⌋ downto 1
    do MAX-HEAPIFY(A, i, n)

${heapify}`,
  sort: `HEAPSORT(A)
  BUILD-MAX-HEAP(A)
  for i ← length[A] downto 2
    do swap A[1] ↔ A[i]
      MAX-HEAPIFY(A, 1, i - 1)

${heapify}`,
  extract: `HEAP-EXTRACT-MAX(A, n)
  if n < 1
    then error “heap underflow”
  max ← A[1]
  A[1] ← A[n]
  MAX-HEAPIFY(A, 1, n-1)
  return max

${heapify}`,
  insert: `MAX-HEAP-INSERT(A, key, n)
  heap-size[A] ← n + 1
  A[n + 1] ← -∞
  HEAP-INCREASE-KEY(A, n + 1, key)

${increase}`,
  increase,
};

/** اندیس‌ها مانند درس از ۱؛ highlight شناسه‌ی خانه‌هاست. */
export function heapSteps(input: number[], op: Op, key = 0, at = 1): Step<HeapState>[] {
  const a = [...input];
  let size = a.length;
  const steps: Step<HeapState>[] = [];
  let record = true;
  const code = heapCode[op].split('\n');
  const line = (text: string) => code.findIndex((l) => l.includes(text)) + 1;
  const add = (text: string, message: string, ...hl: number[]) => {
    if (record) steps.push({ state: { a: [...a], size }, highlight: hl.map(String), codeLine: line(text), message });
  };
  const swap = (i: number, j: number) => { [a[i - 1], a[j - 1]] = [a[j - 1]!, a[i - 1]!]; };
  const down = (i: number, n: number) => {
    const l = 2 * i, r = l + 1;
    let big = l <= n && a[l - 1]! > a[i - 1]! ? l : i;
    if (r <= n && a[r - 1]! > a[big - 1]!) big = r;
    add('if largest ≠ i', `MAX-HEAPIFY در خانه‌ی ${i}: بزرگ‌ترین در خانه‌ی ${big} است.`, i, big);
    if (big === i) return;
    swap(i, big);
    add('exchange A[i] ↔ A[largest]', `خانه‌های ${i} و ${big} جابه‌جا شدند.`, i, big);
    down(big, n);
  };
  const up = (i: number, k: number) => {
    a[i - 1] = k;
    add('A[i] ← key', `کلید خانه‌ی ${i} برابر ${k} شد.`, i);
    while (i > 1 && a[(i >> 1) - 1]! < a[i - 1]!) {
      swap(i, i >> 1);
      add('A[i] ↔ A[PARENT', `${k} از پدر بزرگ‌تر است؛ خانه‌های ${i} و ${i >> 1} جابه‌جا شدند.`, i, i >> 1);
      i >>= 1;
    }
  };
  const build = () => { for (let i = size >> 1; i >= 1; i--) down(i, size); };

  if (op === 'insert' || op === 'extract' || op === 'increase') { record = false; build(); record = true; }
  add(code[0]!, op === 'build' || op === 'sort' ? 'آرایه‌ی ورودی.' : 'ابتدا از داده‌ی شما هرم بیشینه ساخته شد.');
  if (op === 'build') build();
  if (op === 'sort') {
    build();
    for (let i = size; i >= 2; i--) {
      swap(1, i); size = i - 1;
      add('swap A[1]', `بیشینه به جای نهایی خود (خانه‌ی ${i}) رفت.`, 1, i);
      down(1, size);
    }
    size = 0;
  }
  if (op === 'extract') {
    if (size < 1) { add('underflow', 'هرم خالی است (heap underflow).'); return steps; }
    const max = a[0]!;
    a[0] = a[size - 1]!; a.pop(); size--;
    add('A[1] ← A[n]', `بیشینه ${max} برداشته شد و آخرین عنصر به ریشه رفت.`, 1);
    down(1, size);
  }
  if (op === 'insert') {
    a.push(-Infinity); size++;
    add('A[n + 1] ← -∞', 'یک خانه با کلید −∞ به آخر هرم اضافه شد.', size);
    up(size, key);
  }
  if (op === 'increase') {
    if (at < 1 || at > size || key < a[at - 1]!) { add('then error', 'خطا: اندیس نامعتبر است یا کلید جدید از کلید فعلی کوچک‌تر است.'); return steps; }
    up(at, key);
  }
  add(code[0]!, 'پایان.');
  return steps;
}
