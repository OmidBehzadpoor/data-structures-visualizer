import { expect, it } from 'vitest';
import { countOps } from '../src/algorithms/loopCount';

it('Mystry: ورودی‌های کوچک', () => {
  expect(countOps('mystry', 1)).toBe(0);
  expect(countOps('mystry', 2)).toBe(2);
  expect(countOps('mystry', 3)).toBe(8); // i=1: j=2→2، j=3→3 ؛ i=2: j=3→3
});
it('Mystry رشد مکعبی دارد', () => {
  const r = countOps('mystry', 40) / countOps('mystry', 20);
  expect(r).toBeGreaterThan(7);
  expect(r).toBeLessThan(9);
});
it('VeryOdd', () => {
  expect(countOps('veryOdd', 0)).toBe(0);
  expect(countOps('veryOdd', 1)).toBe(2);
  expect(countOps('veryOdd', 2)).toBe(3); // فقط i=1 فرد است: ۲ + ۱
});
it('تقسیم بر دو: مثال n=8 چهار بار تکرار می‌شود', () => {
  expect(countOps('halving', 8)).toBe(4);
  expect(countOps('halving', 1)).toBe(1);
  expect(countOps('halving', 1024)).toBe(11);
});
