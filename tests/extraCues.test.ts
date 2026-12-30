import { describe, expect, it } from 'vitest';
import { skylineCue, tournamentCue, type CueFn } from '../src/audio/cues';
import { skylineSteps } from '../src/algorithms/skyline';
import { tournamentSteps } from '../src/algorithms/tournament';
import type { Step } from '../src/algorithms/types';

const silent = <S,>(steps: Step<S>[], cue: CueFn<S>) => steps.filter((s, i) => i > 0 && !cue(s, steps[i - 1])).length;

describe('صدای صفحه‌های تقسیم و حل', () => {
  it('هیچ مرحله‌ای بی‌صدا نیست', () => {
    expect(silent(skylineSteps([[2, 10, 9], [3, 15, 7], [5, 12, 12], [15, 10, 20], [19, 8, 24]]), skylineCue)).toBe(0);
    expect(silent(tournamentSteps(8), tournamentCue)).toBe(0);
  });
});
