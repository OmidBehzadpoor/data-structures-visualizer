import { describe, expect, it } from 'vitest';
import { celebrityCode, celebritySteps } from '../src/algorithms/celebrity';

describe('آدم مشهور', () => {
  it('با بررسی مستقیم یکی است و حداکثر 3(n−1) سؤال می‌پرسد', () => {
    let x = 11;
    const rnd = (n: number) => { x = (x * 48271) % 2147483647; return x % n; };
    for (let t = 0; t < 600; t++) {
      const n = 2 + rnd(7);
      const m = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i !== j && rnd(2) === 0));
      if (t % 2) { const c = rnd(n); for (let i = 0; i < n; i++) if (i !== c) { m[i]![c] = true; m[c]![i] = false; } }
      const expected = m.findIndex((row, c) => row.every((v) => !v) && m.every((r, i) => i === c || r[c]));
      const steps = celebritySteps(m);
      const end = steps.at(-1)!.state;
      expect(end.result).toBe(expected < 0 ? null : expected);
      expect(end.questions).toBeLessThanOrEqual(3 * (n - 1));
      expect(steps.every((s) => s.codeLine <= celebrityCode.split('\n').length)).toBe(true);
    }
  });
});
