import { countCompares, rng, type Pivot } from '../algorithms/quickSort';

export const MAX_QUICK_ITEMS = 30;

export const quickPresets = [
  { label: 'نمونه', values: [7, 2, 9, 4, 3, 8, 6, 5] },
  { label: 'از قبل مرتب (بدترین حالت)', values: [1, 2, 3, 4, 5, 6, 7, 8] },
  { label: 'برعکس', values: [8, 7, 6, 5, 4, 3, 2, 1] },
  { label: 'عددهای تکراری', values: [4, 4, 4, 4, 4, 4, 4, 4] },
  { label: 'آرایه‌ی بزرگ‌تر', values: [33, 12, 47, 5, 28, 41, 9, 36, 19, 50, 3, 24, 15, 44, 30] },
];

// شماره‌ی خط‌ها در quickSteps (تابع quickLine) به همین کد وابسته است
const choose: Record<Pivot, string> = {
  last: '',
  random: '    r = random.randint(lo, hi)      # محور تصادفی\n    A[r], A[hi] = A[hi], A[r]\n',
  median: '    mid = (lo + hi) // 2             # میانه‌ی سه عدد\n    m = sorted([lo, mid, hi], key=lambda k: A[k])[1]\n    A[m], A[hi] = A[hi], A[m]\n',
};

export const quickCode = (pivot: Pivot) => `${pivot === 'random' ? 'import random\n\n' : ''}def quick_sort(A, lo, hi):
    if lo < hi:
        p = partition(A, lo, hi)
        quick_sort(A, lo, p - 1)
        quick_sort(A, p + 1, hi)

def partition(A, lo, hi):
${choose[pivot]}    pivot = A[hi]
    i = lo - 1
    for j in range(lo, hi):
        if A[j] <= pivot:
            i += 1
            A[i], A[j] = A[j], A[i]
    A[i + 1], A[hi] = A[hi], A[i + 1]
    return i + 1`;

/** امید تعداد مقایسه‌ها با محور تصادفی و عددهای متمایز: 2(n+1)Hn − 4n */
export function expectedCompares(n: number) {
  let h = 0;
  for (let k = 1; k <= n; k++) h += 1 / k;
  return 2 * (n + 1) * h - 4 * n;
}

/** شمارش واقعی: ورودی تصادفی (میانگین چند اجرا) در برابر ورودی مرتب */
export function caseTable(sizes = [8, 16, 32, 64, 128], trials = 200) {
  const rand = rng(7);
  return sizes.map((n) => {
    const sorted = Array.from({ length: n }, (_, i) => i);
    let total = 0;
    for (let t = 0; t < trials; t++) {
      const a = [...sorted];
      for (let i = n - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; }
      total += countCompares(a, 'last');
    }
    return { n, average: total / trials, worst: countCompares(sorted, 'last'), sortedRandomPivot: countCompares(sorted, 'random', 11), sortedMedianPivot: countCompares(sorted, 'median'), nlogn: n * Math.log2(n) };
  });
}

export type InputKind = 'random' | 'sorted' | 'reversed' | 'equal';
export const MAX_EXPERIMENT = 3000;

/** ورودی آزمایشِ تعداد مقایسه‌ها؛ نسخه‌ی تصادفی همیشه همان آرایه را می‌سازد */
export function experimentInput(kind: InputKind, n: number) {
  const a = Array.from({ length: n }, (_, i) => (kind === 'equal' ? 1 : kind === 'reversed' ? n - i : i));
  if (kind === 'random') {
    const rand = rng(n + 1);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; }
  }
  return a;
}

export const threeWayCode = `import random

def quick_sort3(A, lo, hi):
    if lo >= hi:
        return
    p = A[random.randint(lo, hi)]
    lt, k, gt = lo, lo, hi        # مرز کوچک‌ترها، اشاره‌گر، مرز بزرگ‌ترها
    while k <= gt:
        if A[k] < p:
            A[lt], A[k] = A[k], A[lt]
            lt += 1
            k += 1
        elif A[k] > p:
            A[k], A[gt] = A[gt], A[k]
            gt -= 1
        else:
            k += 1
    quick_sort3(A, lo, lt - 1)    # برابرها دیگر لازم نیست مرتب شوند
    quick_sort3(A, gt + 1, hi)`;
