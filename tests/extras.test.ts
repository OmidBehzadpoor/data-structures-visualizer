import { describe, expect, it } from 'vitest';
import { avlCode, avlSteps, balance, type AvlNode, type TreeOp } from '../src/algorithms/avl';
import { btreeCode, btreeSteps, minKeys, type BNode } from '../src/algorithms/btree';
import { move, start, turn } from '../src/algorithms/snake';

/** دنباله‌ی شبه‌تصادفی ولی تکرارپذیر از درج و حذف */
function randomOps(seed: number, count: number, max: number): TreeOp[] {
  let x = seed;
  const rnd = (n: number) => { x = (x * 48271) % 2147483647; return x % n; };
  const live = new Set<number>();
  return Array.from({ length: count }, () => {
    const del = live.size > 0 && (live.size >= max || rnd(5) < 2);
    if (del) { const k = [...live][rnd(live.size)]!; live.delete(k); return { name: 'delete', k }; }
    const k = rnd(100); live.add(k); return { name: 'insert', k };
  });
}
const expected = (ops: TreeOp[]) => {
  const set = new Set<number>();
  for (const o of ops) o.name === 'insert' ? set.add(o.k) : set.delete(o.k);
  return [...set].sort((a, b) => a - b);
};

describe('AVL', () => {
  const keys = (t: AvlNode | null): number[] => (t ? [...keys(t.l), t.k, ...keys(t.r)] : []);
  const ok = (t: AvlNode | null): boolean => !t || (Math.abs(balance(t)) < 2 && ok(t.l) && ok(t.r));

  it('بعد از هر دنباله‌ی درج و حذف، مرتب و متوازن می‌ماند', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const ops = randomOps(seed, 40, 15);
      const steps = avlSteps(ops);
      const { root } = steps.at(-1)!.state;
      expect(ok(root)).toBe(true);
      expect(keys(root)).toEqual(expected(ops));
      expect(steps.every((s) => s.codeLine <= avlCode.split('\n').length)).toBe(true);
    }
  });
  it.each([['LL', [3, 2, 1]], ['RR', [1, 2, 3]], ['LR', [3, 1, 2]], ['RL', [1, 3, 2]]])('حالت %s ریشه را 2 می‌کند', (name, ks) => {
    const steps = avlSteps((ks as number[]).map((k) => ({ name: 'insert', k })));
    expect(steps.some((s) => s.message.includes(name as string))).toBe(true);
    expect(steps.at(-1)!.state.root!.k).toBe(2);
  });
});

describe('B-tree', () => {
  it.each([3, 4, 5])('مرتبه‌ی %i: کلیدها مرتب، اندازه‌ی گره‌ها مجاز و همه‌ی برگ‌ها هم‌عمق', (m) => {
    for (let seed = 1; seed <= 300; seed++) {
      const ops = randomOps(seed, 50, 20);
      const steps = btreeSteps(m, ops);
      const { root } = steps.at(-1)!.state;
      const keys: number[] = [], depths = new Set<number>();
      const walk = (x: BNode, d: number) => {
        expect(x.keys.length).toBeLessThanOrEqual(m - 1);
        if (x !== root) expect(x.keys.length).toBeGreaterThanOrEqual(minKeys(m));
        if (!x.kids.length) { depths.add(d); keys.push(...x.keys); return; }
        expect(x.kids.length).toBe(x.keys.length + 1);
        x.kids.forEach((c, i) => { walk(c, d + 1); if (i < x.keys.length) keys.push(x.keys[i]!); });
      };
      walk(root, 0);
      expect(depths.size).toBe(1);
      expect(keys).toEqual(expected(ops));
      expect(steps.every((s) => s.codeLine <= btreeCode.split('\n').length)).toBe(true);
    }
  });
});

describe('مار (صف)', () => {
  const s0 = () => start(() => 0);
  it('بدون غذا: enqueue و dequeue؛ طول ثابت می‌ماند', () => {
    const s = move(s0());
    expect(s.body).toEqual([[4, 7], [5, 7], [6, 7]]);
    expect(s.left).toEqual([3, 7]);
  });
  it('با غذا فقط enqueue می‌شود', () => {
    expect(move({ ...s0(), food: [6, 7] }).body).toHaveLength(4);
  });
  it('دو کلید پشت سر هم هر دو به نوبت اجرا می‌شوند (FIFO)', () => {
    let s = turn(turn(s0(), [0, -1]), [-1, 0]);
    s = move(move(s));
    expect(s.body.at(-1)).toEqual([4, 6]);
    expect(s.dead).toBe(false);
  });
  it('برگشت روی خود نادیده گرفته می‌شود و دیوار بازی را تمام می‌کند', () => {
    expect(turn(s0(), [-1, 0]).turns).toEqual([]);
    let s = s0();
    for (let i = 0; i < 20; i++) s = move(s, () => 0);
    expect(s.dead).toBe(true);
  });
});
