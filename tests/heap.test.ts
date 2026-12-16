import { describe, expect, it } from 'vitest';
import { heapSteps, type Op } from '../src/algorithms/heap';
const end = (a: number[], op: Op, k = 0, i = 1) => heapSteps(a, op, k, i).at(-1)!.state.a;

describe('هرم', () => {
  it('تمرین‌های درس', () => {
    expect(end([3, 6, 1, 9, 7, 18, 9, 18, 5, 8], 'build')).toEqual([18, 9, 18, 6, 8, 1, 9, 3, 5, 7]);
    expect(end([18, 9, 18, 6, 7, 1, 9, 3, 5, 7], 'sort')).toEqual([1, 3, 5, 6, 7, 7, 9, 9, 18, 18]);
  });
  it('خالی، تک‌عضوی، تکراری، مرتب، وارونه', () => {
    for (const a of [[], [4], [2, 2, 2], [1, 2, 3, 4], [4, 3, 2, 1]]) {
      expect(end(a, 'sort')).toEqual([...a].sort((x, y) => x - y));
      expect(end(a, 'insert', 9)[0]).toBe(9);
      expect(end(a, 'extract')).toHaveLength(Math.max(0, a.length - 1));
    }
  });
  it('افزایش کلید', () => {
    expect(end([1, 2, 3], 'increase', 9, 3)[0]).toBe(9);
    expect(heapSteps([5], 'increase', 1, 1).at(-1)!.message).toContain('خطا');
  });
});

describe('هرم کمینه', () => {
  const m = (a: number[], op: Op, k = 0, i = 1) => heapSteps(a, op, k, i, 'min').at(-1)!.state.a;
  const isMin = (a: number[]) => a.every((v, i) => i === 0 || a[(i - 1) >> 1]! <= v);
  it('ساخت، درج و حذف کمینه', () => {
    expect(m([3, 6, 1, 9, 7, 18, 9, 18, 5, 8], 'build')[0]).toBe(1);
    expect(isMin(m([3, 6, 1, 9, 7, 18, 9, 18, 5, 8], 'build'))).toBe(true);
    expect(m([5, 3, 8], 'insert', 1)[0]).toBe(1);
    expect(m([5, 3, 8, 1], 'extract')[0]).toBe(3);
  });
  it('مرتب‌سازی هرمی کمینه نزولی است و همه‌ی حالت‌ها کار می‌کنند', () => {
    expect(m([4, 1, 3, 2, 16, 9, 10], 'sort')).toEqual([16, 10, 9, 4, 3, 2, 1]);
    for (const a of [[], [4], [2, 2, 2], [1, 2, 3, 4], [4, 3, 2, 1]]) {
      expect(isMin(m(a, 'build'))).toBe(true);
      expect(m(a, 'extract')).toHaveLength(Math.max(0, a.length - 1));
      expect(m(a, 'sort')).toEqual([...a].sort((x, y) => y - x));
    }
  });
  it('کاهش کلید و خطا', () => {
    expect(m([2, 5, 9], 'increase', 1, 3)[0]).toBe(1);
    expect(heapSteps([5], 'increase', 9, 1, 'min').at(-1)!.message).toContain('خطا');
  });
});
