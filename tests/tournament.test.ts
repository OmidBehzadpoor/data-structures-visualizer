import { describe, expect, it } from 'vitest';
import { tournamentCode, tournamentSteps } from '../src/algorithms/tournament';

describe('زمان‌بندی تورنمنت', () => {
  it.each([2, 4, 8, 16])('%i بازیکن: هر جفت دقیقاً یک بار و هر روز یک بازی', (n) => {
    const steps = tournamentSteps(n);
    const { t } = steps.at(-1)!.state;
    t.forEach((row, i) => {
      expect([...row].sort((a, b) => a! - b!)).toEqual([...Array(n).keys()].filter((p) => p !== i));
      row.forEach((v, d) => expect(t[v!]![d]).toBe(i));
    });
    expect(steps.every((s) => s.codeLine <= tournamentCode.split('\n').length)).toBe(true);
  });
});
