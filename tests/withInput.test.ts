import { describe, expect, it } from 'vitest';
import { withInput, sorts } from '../src/content/sorts';
import { improvedCode, simpleCode } from '../src/content/bubbleSort';

describe('withInput', () => {
  it('خط اول را با داده‌ی کاربر عوض می‌کند و تعداد خط‌ها ثابت می‌ماند', () => {
    for (const code of [sorts.counting.code, sorts.insertion.code, simpleCode, improvedCode]) {
      const out = withInput(code, [3, 1, 2]);
      expect(out.split('\n')[0]).toBe('A = [3, 1, 2]');
      expect(out.split('\n').length).toBe(code.split('\n').length);
    }
  });
  it('کدی که A = [...] ندارد (انتخابی) بدون تغییر می‌ماند', () => {
    expect(withInput(sorts.selection.code, [1])).toBe(sorts.selection.code);
  });
  it('A = [] در ادامه‌ی شمارشی دست نمی‌خورد', () => {
    expect(withInput(sorts.counting.code, [9]).split('\n')).toContain('A = []');
  });
});
