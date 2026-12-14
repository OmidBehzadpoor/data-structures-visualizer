import { describe, expect, it } from 'vitest';
import { bubbleSortSteps } from '../src/algorithms/bubbleSort';
import { parseInput } from '../src/algorithms/parseInput';

const example = [5, 12, 3, 4, 7, 1, 0, 6, 19, 8, 13, 4, 2, 10, 16];
const final = (values: number[], improved: boolean) =>
  bubbleSortSteps(values, improved).at(-1)!.state.items.map((i) => i.value);

describe('مرتب‌سازی حبابی', () => {
  it.each([[[]], [[4]], [[2, 2, 1]], [[1, 2, 3]], [[3, 2, 1]], [[-5, 0, -9]], [example]])('%j', (values) => {
    for (const improved of [false, true])
      expect(final(values, improved)).toEqual([...values].sort((a, b) => a - b));
  });

  it('تعداد چاپ‌ها مثل کد اصلی است', () => {
    const simple = bubbleSortSteps(example, false).at(-1)!.state;
    expect(simple.printed).toHaveLength(14);
    expect(simple.printed[0]).toEqual([0, 5, 12, 3, 4, 7, 1, 2, 6, 19, 8, 13, 4, 10, 16]);
    expect(simple.comparisons).toBe(105);
    expect(bubbleSortSteps(example, true).at(-1)!.state.printed).toHaveLength(11);
  });

  it('نسخه‌ی بهبودیافته روی آرایه‌ی مرتب فقط یک دور می‌رود', () => {
    const end = bubbleSortSteps([1, 2, 3, 4], true).at(-1)!;
    expect(end.state.pass).toBe(1);
    expect(end.codeLine).toBe(11);
  });

  it('هر مرحله کپی مستقل دارد', () => {
    const steps = bubbleSortSteps([2, 1], false);
    expect(steps[0]!.state.items.map((i) => i.value)).toEqual([2, 1]);
  });
});

describe('ورودی', () => {
  it('ارقام فارسی را می‌پذیرد', () => {
    expect(parseInput('۵، ۳ −۱')).toEqual({ ok: true, values: [5, 3, -1] });
  });
  it.each(['', '  ', '1.5 2', 'a', '1000', '1e2', Array(31).fill('1').join(' ')])('رد می‌کند: %s', (text) => {
    expect(parseInput(text).ok).toBe(false);
  });
});
