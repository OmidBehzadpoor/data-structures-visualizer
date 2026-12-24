import { describe, expect, it } from 'vitest';
import { mergeSortSteps } from '../src/algorithms/mergeSort';
import { mergePresets, mergeSortCode } from '../src/content/mergeSort';

const last = (a: number[]) => mergeSortSteps(a).at(-1)!.state;

describe('مرتب‌سازی ادغامی (اسلاید جلسه‌ی ۱۵)', () => {
  it('خروجی مرتب است، برای ورودی‌های مختلف', () => {
    const cases = [[1], [2, 1], [5, 5, 5], [3, 1, 2], ...mergePresets.map((p) => p.values), [9, 8, 7, 6, 5, 4, 3, 2, 1, 0, -1, -2, 7, 7, 3, 1]];
    for (let t = 0; t < 40; t++) cases.push(Array.from({ length: 1 + (t % 16) }, () => Math.floor(Math.random() * 41) - 20));
    for (const a of cases) {
      const s = last(a);
      expect(s.nodes[0]!.vals).toEqual([...a].sort((x, y) => x - y));
      expect(s.nodes.every((n) => n.done)).toBe(true);
      expect(s.finished).toBe(true);
    }
  });
  // مقدار هر گره درست لحظه‌ی ساخته‌شدنش (قبل از مرتب‌شدن). تقسیم عمقی است، پس گره‌ها یکی‌یکی ساخته می‌شوند.
  const firstMergeNodes = (a: number[]) => {
    const seen = new Map<string, number[]>();
    for (const st of mergeSortSteps(a)) for (const n of st.state.nodes) if (!seen.has(n.id)) seen.set(n.id, [...n.vals]);
    return [...seen].map(([id, vals]) => ({ id, vals }));
  };
  it('درخت تقسیم ۸ عدد مثل شکل اسلاید ۱۸', () => {
    const nodes = firstMergeNodes([20, 8, 1, 40, 14, 10, 2, 11]);
    const at = (id: string) => nodes.find((n) => n.id === id)!.vals;
    expect(at('r0')).toEqual([20, 8, 1, 40]);
    expect(at('r1')).toEqual([14, 10, 2, 11]);
    expect(at('r00')).toEqual([20, 8]); expect(at('r01')).toEqual([1, 40]);
    expect(at('r10')).toEqual([14, 10]); expect(at('r11')).toEqual([2, 11]);
    expect(nodes).toHaveLength(15);
    expect(last([20, 8, 1, 40, 14, 10, 2, 11]).nodes[0]!.vals).toEqual([1, 2, 8, 10, 11, 14, 20, 40]);
  });
  it('درخت تقسیم ۷ عدد مطابق کد اسلاید ۱۹ (mid = len // 2، نیمه‌ی چپ کوچک‌تر)', () => {
    const nodes = firstMergeNodes([38, 27, 43, 3, 9, 82, 10]);
    const at = (id: string) => nodes.find((n) => n.id === id)!.vals;
    expect(at('r0')).toEqual([38, 27, 43]); expect(at('r1')).toEqual([3, 9, 82, 10]);
    expect(at('r00')).toEqual([38]); expect(at('r01')).toEqual([27, 43]);
    expect(at('r10')).toEqual([3, 9]); expect(at('r11')).toEqual([82, 10]);
    expect(nodes).toHaveLength(13);
  });
  it('مثال ادغام اسلاید ۲۱: L=[3,7,11] و R=[2,8,12,15] ← 2,3,7,8 سپس 11,12,15', () => {
    const steps = mergeSortSteps([3, 7, 11, 2, 8, 12, 15]);
    const top = steps.filter((st) => st.state.merge?.node === 'r' && st.state.lastPlaced !== null);
    expect(top.map((st) => st.state.lastPlaced)).toEqual([2, 3, 7, 8, 11, 12, 15]);
    const m0 = steps.find((st) => st.state.merge?.node === 'r')!.state.merge!;
    expect(m0.left).toEqual([3, 7, 11]);
    expect(m0.right).toEqual([2, 8, 12, 15]);
    expect(top.at(-1)!.state.nodes[0]!.vals).toEqual([2, 3, 7, 8, 11, 12, 15]);
  });
  it('اشاره‌گرها: i + j = k در هر مرحله‌ی ادغام', () => {
    for (const st of mergeSortSteps([5, 2, 9, 1, 7, 3, 8, 4])) { const m = st.state.merge; if (m) expect(m.i + m.j).toBe(m.k); }
  });
  it('تعداد مقایسه‌ها از n−1 در هر ادغام بیشتر نمی‌شود و شمارنده فقط زیاد می‌شود', () => {
    const steps = mergeSortSteps([4, 3, 2, 1]);
    for (let i = 1; i < steps.length; i++) expect(steps[i]!.state.compares).toBeGreaterThanOrEqual(steps[i - 1]!.state.compares);
    expect(steps.at(-1)!.state.compares).toBeLessThanOrEqual(3 + 1 + 1); // دو ادغام دوتایی (۱ مقایسه) + ادغام نهایی (حداکثر ۳)
  });
  it('خط‌های کد درست‌اند', () => {
    const lines = mergeSortCode([1, 2]).split('\n');
    expect(lines).toHaveLength(37);
    expect(lines[0]).toBe('def merge_sort(arr):');
    expect(lines[3]).toContain('mid = len(arr) // 2');
    expect(lines[8]).toContain('merge_sort(left_half)');
    expect(lines[9]).toContain('merge_sort(right_half)');
    expect(lines[11]).toContain('i = j = k = 0');
    expect(lines[14]).toContain('while i < len(left_half) and j < len(right_half)');
    expect(lines[15]).toContain('if left_half[i] < right_half[j]');
    expect(lines[16]).toContain('arr[k] = left_half[i]');
    expect(lines[19]).toContain('arr[k] = right_half[j]');
    expect(lines[24]).toContain('arr[k] = left_half[i]');
    expect(lines[29]).toContain('arr[k] = right_half[j]');
    expect(lines[34]).toBe('arr = [1, 2]');
    expect(lines[35]).toBe('merge_sort(arr)');
    for (const st of mergeSortSteps([3, 1, 2])) { expect(st.codeLine).toBeGreaterThanOrEqual(1); expect(st.codeLine).toBeLessThanOrEqual(37); }
  });
});

import { mergeSortCode as codeFor } from '../src/content/mergeSort';

describe('تقسیم با نیمه‌ی چپ بزرگ‌تر', () => {
  const initial = (a: number[]) => {
    const seen = new Map<string, number[]>();
    for (const st of mergeSortSteps(a, true)) for (const n of st.state.nodes) if (!seen.has(n.id)) seen.set(n.id, [...n.vals]);
    return seen;
  };
  it('درخت ۷ عدد دقیقاً مثل شکل درس است', () => {
    const t = initial([38, 27, 43, 3, 9, 82, 10]);
    expect([t.get('r0'), t.get('r1')]).toEqual([[38, 27, 43, 3], [9, 82, 10]]);
    expect([t.get('r00'), t.get('r01'), t.get('r10'), t.get('r11')]).toEqual([[38, 27], [43, 3], [9, 82], [10]]);
    expect(['r000', 'r001', 'r010', 'r011', 'r100', 'r101'].map((id) => t.get(id))).toEqual([[38], [27], [43], [3], [9], [82]]);
    expect(t.size).toBe(13);
  });
  it('باز هم درست مرتب می‌کند و کد نمایش‌داده‌شده همان تقسیم را نشان می‌دهد', () => {
    for (let n = 1; n <= 16; n++) {
      const a = Array.from({ length: n }, () => Math.floor(Math.random() * 41) - 20);
      expect(mergeSortSteps(a, true).at(-1)!.state.nodes[0]!.vals).toEqual([...a].sort((x, y) => x - y));
    }
    expect(codeFor([1], true).split('\n')[3]).toContain('mid = (len(arr) + 1) // 2');
    expect(codeFor([1]).split('\n')[3]).toContain('mid = len(arr) // 2');
  });
});
