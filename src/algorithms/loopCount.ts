export type LoopAlgo = 'mystry' | 'veryOdd' | 'halving';

/** تعداد اجرای دستورهای O(1) درون هر الگوریتم تمرین‌ها. */
export function countOps(algo: LoopAlgo, n: number): number {
  let c = 0;
  if (algo === 'mystry') {
    for (let i = 1; i <= n - 1; i += 1) for (let j = i + 1; j <= n; j += 1) for (let k = 1; k <= j; k += 1) c += 1;
  } else if (algo === 'veryOdd') {
    for (let i = 1; i <= n; i += 1) {
      if (i % 2 === 1) {
        for (let j = 1; j <= n; j += 1) c += 1; // x ← x + 1
        for (let k = 1; k <= i; k += 1) c += 1; // y ← y + 1
      }
    }
  } else {
    for (let i = n; i >= 1; i /= 2) c += 1; // فقط برای توان‌های ۲ درست است
  }
  return c;
}
