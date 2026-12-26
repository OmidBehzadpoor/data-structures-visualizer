import { describe, expect, it } from 'vitest';
import { polyCode, polySteps } from '../src/algorithms/polynomial';

describe('ضرب چندجمله‌ای‌ها (Karatsuba)', () => {
  it('با ضرب مستقیم یکی است و 3^k ضرب اسکالر دارد', () => {
    let x = 5;
    const rnd = (n: number) => { x = (x * 48271) % 2147483647; return x % n; };
    for (let t = 0; t < 300; t++) {
      const poly = () => Array.from({ length: 1 + rnd(8) }, () => rnd(21) - 10);
      const p = poly(), q = poly();
      const steps = polySteps(p, q);
      const { frames, mults } = steps.at(-1)!.state;
      const n = frames[0]!.a.length;
      const expected = Array<number>(2 * n - 1).fill(0);
      p.forEach((u, i) => q.forEach((v, j) => (expected[i + j]! += u * v)));
      expect(frames[0]!.c).toEqual(expected);
      expect(mults).toBe(3 ** Math.log2(n));
      expect(steps.every((s) => s.codeLine <= polyCode.split('\n').length)).toBe(true);
    }
  });
});
