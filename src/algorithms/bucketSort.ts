import { recorder } from './recorder';

export type BucketState = { input: number[]; taken: number; buckets: number[][]; out: number[]; n: number };

export const bucketCode = `def bucket_sort(A, k):
    lo, hi = min(A), max(A)
    buckets = [[] for _ in range(k)]
    for x in A:                                   # پخش
        i = (x - lo) * k // (hi - lo + 1)
        buckets[i].append(x)
    for B in buckets:                             # مرتب‌سازی هر سطل
        insertion_sort(B)
    result = []
    for B in buckets:                             # جمع‌آوری
        result.extend(B)
    return result`;

export function bucketSteps(A: number[], k: number) {
  const s: BucketState = { input: A, taken: 0, buckets: Array.from({ length: k }, () => []), out: [], n: 0 };
  const { steps, push } = recorder<BucketState>();
  const lo = Math.min(...A), span = Math.max(...A) - lo + 1;
  push(s, 2, `کمترین مقدار ${lo} و بیشترین ${lo + span - 1} است. ${k} سطل خالی می‌سازیم.`);
  for (const x of A) {
    const i = Math.floor(((x - lo) * k) / span);
    s.buckets[i]!.push(x); s.taken++;
    push(s, 6, `${x} به سطل ${i + 1} می‌رود: شماره‌ی سطل از فاصله‌اش تا کمترین مقدار به دست می‌آید.`, [`b${i}`]);
  }
  s.buckets.forEach((B, i) => {
    if (B.length < 2) return;
    for (let p = 1; p < B.length; p++) {
      const x = B[p]!;
      let j = p;
      while (j > 0 && B[j - 1]! > x) { B[j] = B[j - 1]!; j--; }
      B[j] = x;
      push(s, 8, j === p ? `سطل ${i + 1}: ${x} سر جای خودش است.` : `سطل ${i + 1}: ${x} با ${p - j} جابه‌جایی در جای درستش درج شد.`, [`b${i}`, `v${i}-${j}`]);
    }
  });
  s.buckets.forEach((B, i) => {
    if (!B.length) return;
    s.out.push(...B); s.n = s.out.length; s.buckets[i] = [];
    push(s, 11, `سطل ${i + 1} به انتهای خروجی اضافه شد.`, [`b${i}`]);
  });
  push(s, 12, 'سطل‌ها به ترتیب کنار هم گذاشته شدند و آرایه مرتب است.');
  return steps;
}
