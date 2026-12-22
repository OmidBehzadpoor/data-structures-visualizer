import { describe, expect, it } from 'vitest';
import { isPow2, mul, strassenSteps, type Mat } from '../src/algorithms/strassen';

const rnd = (n: number): Mat => Array.from({ length: n }, () => Array.from({ length: n }, () => Math.floor(Math.random() * 19) - 9));
const last = (A: Mat, B: Mat) => strassenSteps(A, B).at(-1)!.state;

describe('الگوریتم استراسن (اسلاید جلسه‌ی ۱۵)', () => {
  it('مثال دستی 2×2: A=[[1,2],[3,4]] و B=[[5,6],[7,8]]', () => {
    const s = last([[1, 2], [3, 4]], [[5, 6], [7, 8]]);
    expect(s.M.map((m) => m![0]![0])).toEqual([65, 35, -2, 8, 24, 22, -30]);
    expect(s.C.map((m) => m![0]![0])).toEqual([19, 22, 43, 50]);
    expect(s.result).toEqual([[19, 22], [43, 50]]);
    expect(s.verified).toBe(true);
  });
  it('برای ماتریس‌های تصادفی 2×2، 4×4 و 8×8 با ضرب معمولی یکی است', () => {
    for (const n of [2, 4, 8]) for (let t = 0; t < 60; t++) {
      const A = rnd(n), B = rnd(n), s = last(A, B);
      expect(s.result, `n=${n}`).toEqual(mul(A, B));
      expect(s.verified).toBe(true);
    }
  });
  it('هفت ضرب بلوکی انجام می‌شود، نه هشت', () => {
    const s = last(rnd(4), rnd(4));
    expect(s.blockMuls).toBe(7);
    expect(s.M.every((m) => m !== null)).toBe(true);
  });
  it('اندازه‌ی بلوک‌ها نصف n است و ۱۴ مرحله دارد', () => {
    const steps = strassenSteps(rnd(4), rnd(4));
    expect(steps).toHaveLength(1 + 1 + 7 + 4 + 1);
    expect(steps[2]!.state.M[0]).toHaveLength(2);
  });
  it('توان ۲ بودن n', () => {
    expect([1, 2, 3, 4, 6, 8].map(isPow2)).toEqual([false, true, false, true, false, true]);
  });
});

import { MAX_CELL, parseMatrixGrid, strassenPresets } from '../src/content/strassen';

describe('ورودی ماتریس', () => {
  it('مثال‌های آماده با قاعده‌ی خود صفحه سازگارند (عددهای بالای ۹ هم مجازند)', () => {
    for (const [n, p] of Object.entries(strassenPresets)) {
      for (const m of [p.A, p.B]) {
        expect(m).toHaveLength(Number(n));
        expect(parseMatrixGrid(m.map((r) => r.map(String))), `n=${n}`).toEqual(m);
      }
    }
    expect(Math.max(...strassenPresets[4]!.A.flat())).toBe(16); // مثال ۴×۴ عدد ۱۰ تا ۱۶ دارد
  });
  it('عدد چندرقمی، منفی و رقم فارسی را قبول می‌کند و غیرعدد را رد می‌کند', () => {
    expect(parseMatrixGrid([['120', '-35'], ['۴۲', ' 7 ']])).toEqual([[120, -35], [42, 7]]);
    expect(parseMatrixGrid([['1.5', '2'], ['3', '4']])).toBeNull();
    expect(parseMatrixGrid([['', '2'], ['3', '4']])).toBeNull();
    expect(parseMatrixGrid([[String(MAX_CELL + 1), '2'], ['3', '4']])).toBeNull();
  });
  it('با بزرگ‌ترین عددهای مجاز هم نتیجه‌ی استراسن دقیقاً با ضرب معمولی یکی است', () => {
    for (const n of [2, 4]) for (const v of [MAX_CELL, -MAX_CELL]) {
      const A = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => ((i + j) % 2 ? v : -v)));
      const B = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => ((i * j) % 2 ? v : MAX_CELL)));
      const s = last(A, B);
      expect(s.result).toEqual(mul(A, B));
      expect(s.verified).toBe(true);
    }
  });
});
