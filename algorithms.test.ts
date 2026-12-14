import { describe, expect, it } from 'vitest';
import { bubbleSortSteps, parseInput } from './src/algorithms/bubbleSort';

describe('bubble sort', () => {
  it('sorts empty, single, duplicate, sorted and reversed inputs', () => {
    for (const values of [[], [4], [2, 2, 1], [1, 2, 3], [3, 2, 1]]) {
      const steps = bubbleSortSteps(values, true);
      const last = steps.at(-1)?.state.map((item) => item.value) ?? [];
      expect(last).toEqual([...values].sort((a, b) => a - b));
    }
  });
  it('rejects empty, non-integer and too-large input', () => {
    expect(parseInput('')).toBeNull();
    expect(parseInput('1.5 2')).toBeNull();
    expect(parseInput(Array(31).fill('1').join(' '))).toBeNull();
  });
});
