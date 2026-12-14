import { describe, expect, it } from 'vitest';
import { countingSteps, insertionSteps, selectionSteps } from '../src/algorithms/sorts';

const values = (steps: ReturnType<typeof insertionSteps>) => steps.at(-1)!.state.items.map((x) => x.value);
const cases = [[], [4], [2, 2, 1], [1, 2, 3], [3, 2, 1], [0, 5, 0]];

describe.each([insertionSteps, selectionSteps, countingSteps])('%o', (run) => {
  it.each(cases.map((c) => [c]))('%j', (c) => expect(values(run(c))).toEqual([...c].sort((a, b) => a - b)));
});

it('خروجی‌ها مثل مثال درس است', () => {
  expect(countingSteps([1, 2, 2, 2, 1, 3, 3, 1, 2, 4, 5]).at(-1)!.state.printed[0]).toBe('[0, 3, 4, 2, 1, 1]');
  const out = insertionSteps([5, 2, -3, 4, 6, -7, 1, 9, 12, 5, -6]).at(-1)!.state.printed;
  expect(out).toHaveLength(11);
  expect(out[0]).toBe('[2, 5, -3, 4, 6, -7, 1, 9, 12, 5, -6]');
});
