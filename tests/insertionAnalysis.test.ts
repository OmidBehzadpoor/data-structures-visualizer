import { expect, it } from 'vitest';
import { analyzeInsertion } from '../src/algorithms/insertionAnalysis';

const t = (v: number[]) => analyzeInsertion(v).rows.map((r) => r.t);
it('بهترین حالت: همه‌ی t_j برابر ۱', () => expect(t([1, 2, 3, 4])).toEqual([1, 1, 1]));
it('بدترین حالت: t_j = j', () => {
  expect(t([4, 3, 2, 1])).toEqual([2, 3, 4]);
  expect(analyzeInsertion([5, 4, 3, 2, 1]).sumT).toBe((5 * 6) / 2 - 1);
});
it('ورودی خالی و تک‌عضوی', () => {
  expect(analyzeInsertion([]).sumT).toBe(0);
  expect(analyzeInsertion([7]).rows).toEqual([]);
});
it('با عنصر تکراری جابه‌جایی اضافه ندارد', () => expect(t([2, 2, 2])).toEqual([1, 1]));
