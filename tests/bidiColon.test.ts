import { describe, expect, it } from 'vitest';
import { bidi, LRI, PDI } from '../src/text/bidi';

describe('متن فارسی با عدد', () => {
  it('عددهای دو طرف دونقطه یک تکه نمی‌شوند', () => {
    for (const t of ['حالت ۴: 30 رنگ پدر را می‌گیرد.', 'چرخش حول 10: 20 بالا می‌آید.', 'سطل ۲: 15 درج شد.']) expect(bidi(t)).toBe(t);
  });
  it('فرمول و فهرست همچنان چپ‌به‌راست جدا می‌شوند', () => {
    expect(bidi('آرایه [3, 9, 10] است')).toContain(`${LRI}[3, 9, 10]${PDI}`);
    expect(bidi('پس x = 5: درست است')).toContain(`${LRI}x = 5${PDI}:`);
    expect(bidi('حالت ۴: n = 8 است')).toBe(`حالت ۴: ${LRI}n = 8${PDI} است`);
  });
});
