import { describe, expect, it } from 'vitest';
import { radixCode, radixPasses, radixSteps, digitCount } from '../src/algorithms/radixSort';

const sample = (seed: number) => Array.from({ length: 1 + (seed % 20) }, (_, i) => (seed * 37 + i * i * 29 + i * 7) % 1000);
const num = (a: number[]) => a.slice().sort((x, y) => x - y);

describe('Radix Sort', () => {
  it('با عددهای تکراری، صفر و طول رقم‌های متفاوت درست مرتب می‌کند', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const A = sample(seed);
      const last = radixSteps(A).at(-1)!;
      expect(last.state.arr).toEqual(num(A));
      expect(last.state.phase).toBe('done');
    }
    expect(radixSteps([0, 0, 0]).at(-1)!.state.arr).toEqual([0, 0, 0]);
    expect(radixSteps([7]).at(-1)!.state.arr).toEqual([7]);
    expect(radixSteps([999, 0, 100]).at(-1)!.state.arr).toEqual([0, 100, 999]);
  });

  it('بعد از دور i، آرایه بر اساس i رقم آخر مرتب است', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const A = sample(seed), passes = radixPasses(A);
      expect(passes).toHaveLength(digitCount(A) + 1);
      passes.forEach((arr, i) => {
        const key = (x: number) => x % 10 ** i;
        for (let j = 1; j < arr.length; j++) expect(key(arr[j - 1]!)).toBeLessThanOrEqual(key(arr[j]!));
      });
    }
  });

  it('هر دور پایدار است: عددهای هم‌رقم همان ترتیبی را دارند که در دور قبل داشتند', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const A = sample(seed), passes = radixPasses(A);
      for (let i = 1; i < passes.length; i++) {
        const digit = (x: number) => Math.floor(x / 10 ** (i - 1)) % 10;
        for (let d = 0; d < 10; d++) expect(passes[i]!.filter((x) => digit(x) === d)).toEqual(passes[i - 1]!.filter((x) => digit(x) === d));
      }
    }
  });

  it('وضعیت پایان هر دور در شبیه‌ساز با radixPasses یکی است', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const A = sample(seed), passes = radixPasses(A);
      const ends = radixSteps(A).filter((s) => s.state.phase === 'ready' && s.state.taken === 0 && s.state.out.length === 0).map((s) => s.state.arr);
      expect(ends.slice(1)).toEqual(passes.slice(1));
    }
  });

  it('خط‌های کد در محدوده‌اند و شمارش پخش و جمع‌آوری درست است', () => {
    const A = [170, 45, 75, 90, 802, 24, 2, 66], steps = radixSteps(A);
    expect(steps.every((s) => s.codeLine >= 1 && s.codeLine <= radixCode.split('\n').length)).toBe(true);
    expect(steps.filter((s) => s.codeLine === 7)).toHaveLength(A.length * 3);
    for (const s of steps) {
      const inQueues = s.state.queues.reduce((n, q) => n + q.length, 0);
      if (s.state.phase === 'distribute') expect(inQueues).toBe(s.state.taken);
      if (s.state.phase === 'collect') expect(inQueues + s.state.out.length).toBe(A.length);
    }
  });

  it('مثال درس: ۳ دور و جواب درست', () => {
    expect(radixPasses([170, 45, 75, 90, 802, 24, 2, 66])).toEqual([
      [170, 45, 75, 90, 802, 24, 2, 66],
      [170, 90, 802, 2, 24, 45, 75, 66],
      [802, 2, 24, 45, 66, 170, 75, 90],
      [2, 24, 45, 66, 75, 90, 170, 802],
    ]);
    expect(radixPasses([329, 457, 657, 839, 436, 720, 355])).toEqual([
      [329, 457, 657, 839, 436, 720, 355],
      [720, 355, 436, 457, 657, 329, 839],
      [720, 329, 436, 839, 355, 457, 657],
      [329, 355, 436, 457, 657, 720, 839],
    ]);
  });
});
