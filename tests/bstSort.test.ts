import { describe, expect, it } from 'vitest';
import { bstSortCodeFor, bstSortSteps } from '../src/algorithms/bstSort';

const end = (a: number[], desc = false) => bstSortSteps(a, desc).at(-1)!.state;

describe('BST Sort', () => {
  it('صعودی و نزولی، با عدد تکراری', () => {
    const a = [5, 3, 9, 3, -1, 12];
    expect(end(a).out).toEqual([-1, 3, 3, 5, 9, 12]);
    expect(end(a, true).out).toEqual([12, 9, 5, 3, 3, -1]);
  });
  it('درخت اریب n(n−1)/2 مقایسه دارد', () => {
    expect(end([1, 2, 3, 4, 5, 6]).comparisons).toBe(15);
  });
  it('خط چاپ در هر دو کد همان خط ۱۰ است', () => {
    for (const d of [false, true]) expect(bstSortCodeFor(d).split('\n')[9]).toContain('print');
    expect(bstSortCodeFor(true)).toContain('REVERSE-INORDER(v)');
  });
});
