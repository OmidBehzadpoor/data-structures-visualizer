import { describe, expect, it } from 'vitest';
import { LRI as L, PDI as P, bidi } from '../src/text/bidi';
import { mergeSortSteps } from '../src/algorithms/mergeSort';
import { powerSteps } from '../src/algorithms/power';

describe('جداسازی متن چپ‌به‌راست در جمله‌ی فارسی', () => {
  it('فرمول و فهرست عددها جدا می‌شوند و نشانه‌های جمله بیرون می‌مانند', () => {
    expect(bidi('n = 4 زوج است: 2^4 = (2^2)². پس')).toBe(`${L}n = 4${P} زوج است: ${L}2^4 = (2^2)²${P}. پس`);
    expect(bidi('لیست [3, 9, 10] است.')).toBe(`لیست ${L}[3, 9, 10]${P} است.`);
  });
  it('پرانتز جمله‌ی فارسی داخل تکه نمی‌رود ولی پرانتز خود عبارت می‌ماند', () => {
    expect(bidi('(مثلاً C11 = A11·B11 + A12·B21)، پس')).toBe(`(مثلاً ${L}C11 = A11·B11 + A12·B21${P})، پس`);
    expect(bidi('صدا زدن merge_sort(left_half): نیمه')).toBe(`صدا زدن ${L}merge_sort(left_half)${P}: نیمه`);
    expect(bidi('آخرین نفر (13) به')).toBe(`آخرین نفر ${L}(13)${P} به`);
  });
  it('عدد منفی، رقم فارسی و کلمه‌ی تنها', () => {
    expect(bidi('مقدار -2 است')).toBe(`مقدار ${L}-2${P} است`);
    expect(bidi('با n = ۱۳ هر بار')).toBe(`با ${L}n = ۱۳${P} هر بار`);
    expect(bidi('نفر 2 و cur جلو رفت')).toBe('نفر 2 و cur جلو رفت');
    expect(bidi('متن کاملاً فارسی است.')).toBe('متن کاملاً فارسی است.');
  });
  it('فقط نشانه‌ی نامرئی اضافه می‌کند و هیچ حرفی کم یا جابه‌جا نمی‌شود', () => {
    for (const st of [...powerSteps(-3, 9), ...mergeSortSteps([38, 27, 43, -3, 9])])
      expect(bidi(st.message).replace(/[\u2066\u2069]/g, '')).toBe(st.message);
  });
});
