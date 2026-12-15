import { expect, it } from 'vitest';
import { evalRecurrence, solveMaster } from '../src/algorithms/master';

const text = (a: number, b: number, p: number, k = 0) => { const r = solveMaster({ a, b, p, k }); return r.applies ? r.text : 'NA'; };
it('مثال‌ها و تمرین‌های درس', () => {
  expect(text(4, 2, 1)).toBe('Θ(n^2)');
  expect(text(4, 2, 2)).toBe('Θ(n^2 lg n)');
  expect(text(4, 2, 3)).toBe('Θ(n^3)');
  expect(text(9, 3, 1)).toBe('Θ(n^2)');
  expect(text(4, 2, 2.5)).toBe('Θ(n^2.5)');
  expect(text(4, 2, 2, -1)).toBe('NA');
  expect(text(2, 2, 1)).toBe('Θ(n lg n)');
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
