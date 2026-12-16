import { expect, it } from 'vitest';
import { parseOps } from '../src/algorithms/parseOps';
import { listSpec } from '../src/algorithms/linkedList';
import { singlyListSteps, validateSinglyOps } from '../src/algorithms/singlyList';

const run = (text: string) => {
  const r = parseOps(text, listSpec);
  if (!r.ok) throw new Error(r.error);
  const steps = singlyListSteps(r.ops);
  return steps.at(-1)!.state;
};
const order = (text: string) => { const s = run(text); const out: string[] = []; for (let id = s.head; id; id = s.nodes[id]!.next) out.push(s.nodes[id]!.data); return out; };

it('درج اول لیست و بعد از گره', () => {
  expect(order('insert_after head c, insert_after head b, insert_after head a')).toEqual(['a', 'b', 'c']);
  expect(order('insert_after head a, insert_after get(0) b, insert_after get(1) c')).toEqual(['a', 'b', 'c']);
});
it('حذف از اول، وسط و آخر', () => {
  const base = 'insert_after head c, insert_after head b, insert_after head a';
  expect(order(`${base}, delete get(0)`)).toEqual(['b', 'c']);
  expect(order(`${base}, delete get(1)`)).toEqual(['a', 'c']);
  expect(order(`${base}, delete get(2)`)).toEqual(['a', 'b']);
  expect(order(`${base}, delete get(0), delete get(0), delete get(0)`)).toEqual([]);
});
it('عنصر تکراری با جایگاه جداگانه کار می‌کند', () => {
  expect(order('insert_after head 5, insert_after get(0) 5, insert_after get(1) 5, delete get(1)')).toEqual(['5', '5']);
});
it('خطاها', () => {
  expect(run('get 0').failed).toBe(true);
  expect(run('insert_after head a, delete find(zz)').failed).toBe(true);
  expect(run('delete head').failed).toBe(true);
  expect(validateSinglyOps([{ name: 'delete', args: ['find(a).prev'] }])).toMatch(/نامعتبر/);
});
it('find، size و is_empty', () => {
  const s = run('insert_after head a, find a, find b, size, is_empty');
  expect(s.output).toEqual(['find(a) → a', 'find(b) → None', 'size() → 1', 'is_empty() → False']);
});
