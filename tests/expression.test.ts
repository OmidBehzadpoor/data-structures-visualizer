import { describe, expect, it } from 'vitest';
import { expressionSteps, tokenize } from '../src/algorithms/expression';

const run = (text: string) => {
  const r = tokenize(text);
  if (!r.ok) throw new Error(r.error);
  return expressionSteps(r.tokens).at(-1)!.state;
};

describe('ارزیابی عبارت', () => {
  it('با حساب مستقیم یکی است (اولویت، پرانتز و توان راست‌به‌چپ)', () => {
    for (const e of ['3 + 4 * 2', '(3 + 4) * 2', '2 ^ 3 ^ 2', '10 - 4 - 3', '100 / 5 / 2', '((2)) * (3 + 5) - 4 ^ 2 / 8', '7']) {
      expect(Number(run(e).stack[0])).toBe(Function(`return ${e.replace(/\^/g, '**')}`)() as number);
    }
    expect(run('(3 + 4) * 2').postfix).toEqual(['3', '4', '+', '2', '*']);
  });
  it('تقسیم بر صفر و ورودی نادرست', () => {
    expect(run('8 / (4 - 4)').failed).toBe(true);
    for (const bad of ['', '3 +', '(2 + 3', '2 + 3)', '2 3', '-5', 'a + 1']) expect(tokenize(bad).ok).toBe(false);
  });
});
