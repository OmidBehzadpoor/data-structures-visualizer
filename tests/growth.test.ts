import { expect, it } from 'vitest';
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
