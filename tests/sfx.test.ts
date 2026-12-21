import { describe, expect, it } from 'vitest';
import { bracketSteps } from '../src/algorithms/brackets';
import { bubbleSortSteps } from '../src/algorithms/bubbleSort';
import { bstSteps, fromSequence } from '../src/algorithms/bst';
import { heapSteps } from '../src/algorithms/heap';
import { parseOps } from '../src/algorithms/parseOps';
import { stackSpec, stackSteps } from '../src/algorithms/stack';
import { bstCue, bubbleCue, heapCue, structCue, type Cue, type CueFn } from '../src/audio/cues';
import { play, setSoundEnabled, soundEnabled } from '../src/audio/sfx';
import type { Step } from '../src/algorithms/types';

const cues = <S,>(steps: Step<S>[], cue: CueFn<S>): Cue[] => steps.map((s, i) => cue(s, steps[i - 1]));
const kinds = (c: Cue[]) => new Set(c.filter(Boolean).map((x) => x!.sfx));

describe('موتور صدا', () => {
  it('بدون مرورگر و WebAudio خطا نمی‌دهد و کلید خاموش/روشن کار می‌کند', () => {
    expect(() => play('click')).not.toThrow();
    setSoundEnabled(false);
    expect(soundEnabled()).toBe(false);
    expect(() => play('done')).not.toThrow();
    setSoundEnabled(true);
    expect(soundEnabled()).toBe(true);
  });
});

describe('صدای مرحله‌ها', () => {
  it('مرتب‌سازی حبابی: مقایسه، جابه‌جایی و پایان دور', () => {
    const k = kinds(cues(bubbleSortSteps([5, 2, 4, 1], false), bubbleCue));
    expect(k.has('tick')).toBe(true);
    expect(k.has('swap')).toBe(true);
    expect(k.has('sorted')).toBe(true);
  });
  it('پشته: درج و حذف صدای متفاوت دارند و سرریز خطا می‌دهد', () => {
    const run = (text: string, size: number) => {
      const r = parseOps(text, stackSpec);
      if (!r.ok) throw new Error(r.error);
      return kinds(cues(stackSteps(size, r.ops), structCue));
    };
    const k = run('push 1, push 2, pop', 5);
    expect(k.has('push')).toBe(true);
    expect(k.has('pop')).toBe(true);
    expect(run('push 1, push 2, push 3', 2).has('error')).toBe(true);
  });
  it('تطبیق پرانتزها: جفت‌شدن و پایان موفق', () => {
    const k = kinds(cues(bracketSteps('(a[b])'), structCue));
    expect(k.has('match')).toBe(true);
    expect(k.has('success')).toBe(true);
    expect(kinds(cues(bracketSteps('(a]'), structCue)).has('error')).toBe(true);
  });
  it('هرم: جابه‌جایی و درج', () => {
    const k = kinds(cues(heapSteps([3, 9, 2, 1], 'insert', 10, 1, 'max'), heapCue));
    expect(k.size).toBeGreaterThan(0);
  });
  it('درخت جستجو: درج گره صدای push دارد', () => {
    const k = kinds(cues(bstSteps(fromSequence([20, 10]), 'insert', 30), bstCue));
    expect(k.has('push')).toBe(true);
  });
});
