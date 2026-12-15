import { describe, expect, it } from 'vitest';
import { checkBound, pairs } from '../src/algorithms/growth';

const [on2, om5, theta, om100, big] = pairs;
it('مثال‌های درس با مقدارهای پیشنهادی درست‌اند', () => {
  for (const p of [on2!, om5!, theta!, big!]) expect(checkBound(p)).toEqual({ ok: true });
});
it('مقدار نامناسب نقض را نشان می‌دهد', () => {
  expect(checkBound({ ...on2!, n0: 5 })).toEqual({ ok: false, n: 5 }); // 2·25=50 < 25+50
  expect(checkBound({ ...on2!, c: 1 }).ok).toBe(false);
});
it('100n+5 از مرتبه‌ی Ω(n²) نیست', () => {
  expect(checkBound(om100!).ok).toBe(false);
});

describe('نمودار با n بزرگ', () => {
  it('لگاریتم‌ها با مقدارهای واقعی می‌خوانند و سرریز نمی‌کنند', async () => {
    const { log10Fns, fns, sampleNs, MAX_N } = await import('../src/algorithms/growth');
    for (const k of Object.keys(fns) as (keyof typeof fns)[]) if (k !== 'fact') expect(log10Fns[k](50)).toBeCloseTo(Math.log10(fns[k].f(50)), 6);
    expect(log10Fns.fact(50)).toBeCloseTo(Math.log10(fns.fact.f(50)), 4);
    expect(log10Fns.fact(10)).toBeCloseTo(Math.log10(3628800), 6);
    for (const k of Object.keys(log10Fns) as (keyof typeof log10Fns)[]) for (const n of [1, 5, 170, 1024, MAX_N]) expect(Number.isNaN(log10Fns[k](n))).toBe(false);
    expect(Number.isFinite(log10Fns.exp(MAX_N)) && Number.isFinite(log10Fns.fact(MAX_N))).toBe(true);
  });
  it('نمونه‌گیری مرتب و محدود', async () => {
    const { sampleNs } = await import('../src/algorithms/growth');
    for (const x of [false, true]) { const s = sampleNs(1_000_000, x); expect(s[0]).toBe(1); expect(s.at(-1)).toBe(1_000_000); expect(s.length).toBeLessThanOrEqual(242); expect(s.every((v, i) => i === 0 || v > s[i - 1]!)).toBe(true); }
    expect(sampleNs(5, false)).toEqual([1, 2, 3, 4, 5]);
  });
});
