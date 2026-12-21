import { expect, it } from 'vitest';
import { evalRecurrence, solveMaster } from '../src/algorithms/master';

const text = (a: number, b: number, p: number, k = 0) => { const r = solveMaster({ a, b, p, k }); return r.applies ? r.text : 'NA'; };
it('مثال‌ها و تمرین‌های درس', () => {
  expect(text(4, 2, 1)).toBe('Θ(n²)');
  expect(text(4, 2, 2)).toBe('Θ(n² lg n)');
  expect(text(4, 2, 3)).toBe('Θ(n³)');
  expect(text(9, 3, 1)).toBe('Θ(n²)');
  expect(text(4, 2, 2.5)).toBe('Θ(n^2.5)');
  expect(text(4, 2, 2, -1)).toBe('NA');
  expect(text(2, 2, 1)).toBe('Θ(n lg n)');
});
it('توان صفر n نوشته نمی‌شود و توان دلخواه n و lg پذیرفته می‌شود', () => {
  expect(text(1, 2, 0)).toBe('Θ(lg n)');
  expect(text(4, 2, 3, 1)).toBe('Θ(n³ lg n)');
  expect(text(4, 2, 3, -1)).toBe('Θ(n³/lg n)');
  expect(text(4, 2, 2, 2)).toBe('Θ(n² lg^3 n)');
  const r = solveMaster({ a: 4, b: 2, p: 3, k: -1 });
  expect(r.applies && r.regularity).toBe(0.75);
});
it('نسبت T به Θ به ثابت میل می‌کند', () => {
  const inp = { a: 4, b: 2, p: 2, k: 0 };
  const r = solveMaster(inp);
  if (!r.applies) throw new Error();
  const ratio = (m: number) => evalRecurrence(inp, m) / r.theta(2 ** m);
  expect(Math.abs(ratio(30) - ratio(29))).toBeLessThan(0.05);
});
it('قانون منظم‌بودن مورد ۳ کمتر از ۱ است', () => {
  const r = solveMaster({ a: 4, b: 2, p: 3, k: 0 });
  expect(r.applies && r.regularity).toBe(0.5);
});

import { constTex } from '../src/algorithms/master';
it('ثابت منظم‌بودن وقتی خیلی کوچک است صفر نوشته نمی‌شود', () => {
  expect(constTex(0.5)).toBe('0.500');
  expect(constTex(0.0123)).toBe('0.012');
  const r = solveMaster({ a: 1, b: 27, p: 6, k: 0 });
  expect(r.applies && r.regularity).toBeCloseTo(27 ** -6, 15);
  expect(constTex(27 ** -6)).toBe('2.58\\times 10^{-9}');
});
