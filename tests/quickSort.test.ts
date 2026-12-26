import { describe, expect, it } from 'vitest';
import { countCompares, quickLine, quickSteps, type Pivot } from '../src/algorithms/quickSort';
import { MAX_QUICK_ITEMS, caseTable, expectedCompares, quickCode, quickPresets } from '../src/content/quickSort';

const modes: Pivot[] = ['last', 'random', 'median'];
const rnd = (n: number) => Array.from({ length: n }, () => Math.floor(Math.random() * 41) - 20);

describe('مرتب‌سازی سریع', () => {
  it('هر دو نوع محور، ورودی‌های گوناگون را درست مرتب می‌کنند', () => {
    const cases = [[5], [2, 1], [3, 3, 3], ...quickPresets.map((p) => p.values), ...Array.from({ length: 200 }, (_, t) => rnd(1 + (t % MAX_QUICK_ITEMS)))];
    for (const pivot of modes) for (const a of cases) {
      const s = quickSteps(a, pivot).at(-1)!.state;
      expect(s.a, `${pivot} ${a}`).toEqual([...a].sort((x, y) => x - y));
      expect(new Set(s.placed).size).toBe(a.length);
      expect(s.status).toBe('ok');
    }
  });
  it('بعد از هر partition محور سر جای خودش است و دو طرف درست‌اند', () => {
    for (const pivot of modes) {
      const steps = quickSteps([7, 2, 9, 4, 3, 8, 6, 5], pivot);
      for (const st of steps.filter((x) => x.codeLine === quickLine(14, pivot))) {
        const { a, lo, hi, pivotAt } = st.state, p = a[pivotAt!]!;
        expect(a.slice(lo, pivotAt!).every((v) => v <= p)).toBe(true);
        expect(a.slice(pivotAt! + 1, hi + 1).every((v) => v > p)).toBe(true);
      }
    }
  });
  it('شمارنده‌ی شبیه‌ساز و شمارش جدول یکی است', () => {
    for (const pivot of modes) for (let t = 0; t < 30; t++) {
      const a = rnd(2 + t);
      expect(quickSteps(a, pivot, 9).at(-1)!.state.compares).toBe(countCompares(a, pivot, 9));
    }
  });
  it('ورودی مرتب با محور آخر: دقیقاً n(n−1)/2 مقایسه و عمق n', () => {
    for (let n = 2; n <= 20; n++) {
      const sorted = Array.from({ length: n }, (_, i) => i);
      const s = quickSteps(sorted, 'last').at(-1)!.state;
      expect(s.compares).toBe((n * (n - 1)) / 2);
      expect(s.maxDepth).toBe(n);
    }
  });
  it('میانگین ورودی‌های تصادفی نزدیک فرمول 2(n+1)Hn − 4n است', () => {
    for (const row of caseTable([16, 64, 128], 600)) expect(Math.abs(row.average / expectedCompares(row.n) - 1)).toBeLessThan(0.04);
  });
  it('خط‌های روشن‌شده روی دستور درست‌اند', () => {
    const expected: [number, string][] = [[1, 'def quick_sort'], [2, 'if lo < hi'], [3, 'p = partition'], [5, 'quick_sort(A, p + 1, hi)'], [8, 'pivot = A[hi]'], [11, 'if A[j] <= pivot'], [13, 'A[i], A[j] = A[j], A[i]'], [14, 'A[i + 1], A[hi]']];
    for (const pivot of modes) {
      const lines = quickCode(pivot).split('\n');
      for (const [base, text] of expected) expect(lines[quickLine(base, pivot) - 1], `${pivot} ${base}`).toContain(text);
      expect(lines[quickLine(7, pivot) + 2 - 1]).toContain(pivot === 'random' ? 'A[r], A[hi]' : pivot === 'median' ? 'key=lambda' : 'i = lo - 1');
      if (pivot === 'median') expect(lines[quickLine(7, pivot) + 3 - 1]).toContain('A[m], A[hi]');
    }
  });
  it('شناسه‌ی ستون‌ها همراه عددشان حرکت می‌کند و جابه‌جایی‌ها علامت‌دارند', () => {
    for (const pivot of modes) {
      const steps = quickSteps([4, 1, 4, 3, 2], pivot);
      for (const s of steps) {
        expect(s.state.items.map((x) => x.value)).toEqual(s.state.a);
        expect(new Set(s.state.items.map((x) => x.id)).size).toBe(5);
        if (s.state.swapping) expect(s.highlight.length).toBeGreaterThan(0);
      }
    }
  });
  it('میانه‌ی سه روی ورودی مرتب بسیار کمتر از n(n−1)/2 مقایسه می‌کند', () => {
    const sorted = Array.from({ length: 128 }, (_, i) => i);
    expect(countCompares(sorted, 'median')).toBeLessThan((128 * 127) / 2 / 4);
  });
});
