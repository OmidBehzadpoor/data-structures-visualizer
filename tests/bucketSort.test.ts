import { describe, expect, it } from 'vitest';
import { bucketSteps } from '../src/algorithms/bucketSort';

describe('Bucket Sort', () => {
  it('با عددهای تکراری و منفی درست مرتب می‌کند', () => {
    for (const k of [3, 5, 10]) for (let seed = 1; seed <= 80; seed++) {
      const A = Array.from({ length: 1 + (seed % 20) }, (_, i) => ((seed * 31 + i * i * 17) % 101) - 50);
      expect(bucketSteps(A, k).at(-1)!.state.out).toEqual([...A].sort((a, b) => a - b));
    }
  });
});
