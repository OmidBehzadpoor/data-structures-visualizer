import { describe, expect, it } from 'vitest';
import { bplusSteps, minOf, type PNode } from '../src/algorithms/bplus';
import type { TreeOp } from '../src/algorithms/avl';

describe('B+ tree', () => {
  it('بعد از درج و حذف تصادفی، کلیدها مرتب، برگ‌ها هم‌عمق و گره‌ها دست‌کم نیمه‌پرند', () => {
    for (const m of [3, 4, 5]) for (let seed = 1; seed <= 60; seed++) {
      const set = new Set<number>(), ops: TreeOp[] = [];
      let r = seed;
      for (let i = 0; i < 50; i++) {
        r = (r * 75 + 74) % 65537;
        const k = r % 40, name = r % 3 === 0 ? 'delete' : 'insert';
        ops.push({ name, k }); if (name === 'insert') set.add(k); else set.delete(k);
      }
      const { root } = bplusSteps(m, ops).at(-1)!.state;
      const depths = new Set<number>(), keys: number[] = [];
      const walk = (x: PNode, d: number, lo: number, hi: number) => {
        expect(x.keys.length).toBeLessThanOrEqual(m - 1);
        if (d) expect(x.keys.length).toBeGreaterThanOrEqual(minOf(m, !x.kids.length));
        expect(x.keys.every((k) => k >= lo && k < hi)).toBe(true);
        if (!x.kids.length) { depths.add(d); keys.push(...x.keys); }
        else x.kids.forEach((c, i) => walk(c, d + 1, x.keys[i - 1] ?? lo, x.keys[i] ?? hi));
      };
      walk(root, 0, -Infinity, Infinity);
      expect(depths.size).toBe(1);
      expect(keys).toEqual([...set].sort((a, b) => a - b));
    }
  });
  it('پیمایش بازه', () => {
    const ops: TreeOp[] = [...[1, 9, 3, 7, 5, 11, 13].map((k) => ({ name: 'insert' as const, k })), { name: 'range', k: 4, to: 11 }];
    expect(bplusSteps(3, ops).at(-1)!.state.found).toEqual([5, 7, 9, 11]);
  });
});
