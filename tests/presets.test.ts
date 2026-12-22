import { describe, expect, it } from 'vitest';
import { parseInput } from '../src/algorithms/parseInput';
import { MAX_K, MAX_PEOPLE, MIN_K, MIN_PEOPLE, josephusPresets } from '../src/content/josephus';
import { MAX_MERGE_ITEMS, mergePresets } from '../src/content/mergeSort';
import { MAX_N, MAX_X, powerPresets } from '../src/content/power';

// هر نمونه‌ی آماده باید با قاعده‌ی ورودی همان صفحه سازگار باشد، وگرنه کاربر با یک کلیک به خطا می‌خورد
describe('نمونه‌های آماده با محدودیت ورودی صفحه‌شان سازگارند', () => {
  it('مرتب‌سازی ادغامی', () => {
    for (const p of mergePresets) {
      const r = parseInput(p.values.join(' '));
      expect(r.ok, p.label).toBe(true);
      expect(p.values.length, p.label).toBeLessThanOrEqual(MAX_MERGE_ITEMS);
    }
  });
  it('مسئله‌ی توان', () => {
    for (const p of powerPresets) {
      expect(Math.abs(p.x), p.label).toBeLessThanOrEqual(MAX_X);
      expect(p.n, p.label).toBeGreaterThanOrEqual(0);
      expect(p.n, p.label).toBeLessThanOrEqual(MAX_N);
    }
  });
  it('مسئله‌ی ژوزف', () => {
    for (const p of josephusPresets) {
      expect(p.n).toBeGreaterThanOrEqual(MIN_PEOPLE); expect(p.n).toBeLessThanOrEqual(MAX_PEOPLE);
      expect(p.k).toBeGreaterThanOrEqual(MIN_K); expect(p.k).toBeLessThanOrEqual(MAX_K);
    }
  });
});
