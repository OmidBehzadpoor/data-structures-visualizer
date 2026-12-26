import { describe, expect, it } from 'vitest';
import { skylineCode, skylineSteps, type Building } from '../src/algorithms/skyline';

describe('آسمان‌خراش‌ها', () => {
  it('با محاسبه‌ی مستقیم روی ورودی‌های تصادفی یکی است', () => {
    let x = 7;
    const rnd = (n: number) => { x = (x * 48271) % 2147483647; return x % n; };
    for (let t = 0; t < 500; t++) {
      const bs: Building[] = Array.from({ length: 1 + rnd(8) }, () => { const l = rnd(30); return [l, 1 + rnd(15), l + 1 + rnd(10)]; });
      const expected: [number, number][] = [];
      for (let p = 0; p <= 40; p++) {
        const h = Math.max(0, ...bs.filter(([l, , r]) => l <= p && p < r).map((b) => b[1]));
        if ((expected.at(-1)?.[1] ?? 0) !== h) expected.push([p, h]);
      }
      const steps = skylineSteps(bs);
      expect(steps.at(-1)!.state.out).toEqual(expected);
      expect(steps.every((s) => s.codeLine <= skylineCode.split('\n').length)).toBe(true);
    }
  });
});
