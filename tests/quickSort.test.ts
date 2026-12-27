import { describe, expect, it } from 'vitest';
import { countCompares, quickLine, quickListing, quickSteps, type Pivot } from '../src/algorithms/quickSort';
import { MAX_QUICK_ITEMS, caseTable, expectedCompares, quickCode, quickPresets } from '../src/content/quickSort';

const modes: Pivot[] = ['first', 'random', 'last', 'median'];
const rnd = (n: number) => Array.from({ length: n }, () => Math.floor(Math.random() * 41) - 20);
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

describe('مرتب‌سازی سریع (جلسه‌ی ۱۶)', () => {
  it('ردگیری مثال درس با محور اول: همان حالت‌های اسلاید', () => {
    const steps = quickSteps([6, 10, 13, 5, 8, 3, 2, 11], 'first');
    const firstPlace = steps.findIndex((s) => s.codeLine === quickLine('place', 'first'));
    const states = steps.slice(0, firstPlace + 1)
      .filter((s) => s.codeLine === quickLine('swap', 'first') || s.codeLine === quickLine('place', 'first'))
      .map((s) => s.state.a.join(' '));
    expect(states).toEqual(['6 5 13 10 8 3 2 11', '6 5 3 10 8 13 2 11', '6 5 3 2 8 13 10 11', '2 5 3 6 8 13 10 11']);
    expect(steps[firstPlace]!.state.pivotAt).toBe(3); // خانه‌ی ۴ با شماره‌گذاری از ۱
  });
  it('همه‌ی روش‌های محور ورودی‌های گوناگون را درست مرتب می‌کنند', () => {
    const cases = [[5], [2, 1], [3, 3, 3], ...quickPresets.map((p) => p.values), ...Array.from({ length: 200 }, (_, t) => rnd(1 + (t % MAX_QUICK_ITEMS)))];
    for (const pivot of modes) for (const a of cases) {
      const s = quickSteps(a, pivot).at(-1)!.state;
      expect(s.a, `${pivot} ${a}`).toEqual([...a].sort((x, y) => x - y));
      expect(new Set(s.placed).size).toBe(a.length);
      expect(s.status).toBe('ok');
    }
  });
  it('بعد از هر partition محور سر جای خودش است و دو طرف درست‌اند', () => {
    for (const pivot of modes) for (let t = 0; t < 20; t++) {
      for (const st of quickSteps(rnd(12), pivot, t).filter((x) => x.codeLine === quickLine('place', pivot))) {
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
  it('آرایه‌ی مرتب (صعودی یا نزولی) با محور اول: دقیقاً n(n−1)/2 مقایسه', () => {
    for (let n = 2; n <= 24; n++) {
      expect(countCompares(range(n), 'first'), `asc ${n}`).toBe((n * (n - 1)) / 2);
      expect(countCompares(range(n).reverse(), 'first'), `desc ${n}`).toBe((n * (n - 1)) / 2);
      expect(countCompares(range(n), 'last')).toBe((n * (n - 1)) / 2);
    }
    expect(quickSteps(range(10), 'first').at(-1)!.state.maxDepth).toBe(10);
  });
  it('میانگین ورودی‌های تصادفی نزدیک فرمول 2(n+1)Hn − 4n است', () => {
    for (const row of caseTable([16, 64, 128], 600)) expect(Math.abs(row.average / expectedCompares(row.n) - 1)).toBeLessThan(0.04);
  });
  it('شبه‌کد محور اول همان شبه‌کد درس است', () => {
    const code = quickCode('first');
    for (const line of ['QUICKSORT(A, p, r)', 'if p < r', 'then q ← PARTITION(A, p, r)', 'QUICKSORT(A, p, q−1)', 'QUICKSORT(A, q+1, r)', 'x ← A[p]', 'i ← p', 'for j ← p+1 to q', 'do if A[j] ≤ x', 'then i ← i + 1', 'swap A[i] ↔ A[j]', 'swap A[p] ↔ A[i]', 'return i']) expect(code).toContain(line);
    expect(quickCode('random')).toContain('k ← random-number(p..q)');
  });
  it('هر مرحله روی یک خط واقعی از شبه‌کد همان روش است', () => {
    for (const pivot of modes) {
      const lines = quickListing(pivot);
      for (const s of quickSteps([4, 1, 4, 3, 2], pivot)) expect(lines[s.codeLine - 1]?.[0], `${pivot} ${s.codeLine}`).toBeTruthy();
    }
  });
  it('شناسه‌ی ستون‌ها همراه عددشان حرکت می‌کند و جابه‌جایی‌ها علامت‌دارند', () => {
    for (const pivot of modes) for (const s of quickSteps([4, 1, 4, 3, 2], pivot)) {
      expect(s.state.items.map((x) => x.value)).toEqual(s.state.a);
      expect(new Set(s.state.items.map((x) => x.id)).size).toBe(5);
      if (s.state.swapping) expect(s.highlight.length).toBeGreaterThan(0);
    }
  });
  it('میانه‌ی سه روی ورودی مرتب بسیار کمتر از n(n−1)/2 مقایسه می‌کند', () => {
    expect(countCompares(range(128), 'median')).toBeLessThan((128 * 127) / 2 / 4);
  });
});
