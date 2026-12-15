import { describe, expect, it } from 'vitest';
import { hashSteps, probe } from '../src/algorithms/hash';
import { rbSteps, type RB } from '../src/algorithms/redBlack';
const bh = (n?: RB): number => (n ? (bh(n.l) === bh(n.r) ? bh(n.l) : NaN) + (n.red ? 0 : 1) : 0);
const ok = (n?: RB): boolean => !n || (!(n.red && (n.l?.red || n.r?.red)) && ok(n.l) && ok(n.r));
const inorder = (n?: RB): number[] => (n ? [...inorder(n.l), n.k, ...inorder(n.r)] : []);
describe('درهم‌سازی', () => {
  it('زنجیره و کاوش خطی', () => {
    expect(hashSteps('chain', 3, [{ name: 'insert', k: 3 }, { name: 'insert', k: 6 }]).at(-1)!.state.slots[0]).toEqual(['6', '3']);
    const s = hashSteps('linear', 3, [3, 6, 9].map((k) => ({ name: 'insert', k })).concat({ name: 'insert', k: 12 }));
    expect(s.at(-1)!.state.slots).toEqual([['3'], ['6'], ['9']]);
    expect(s.at(-1)!.message).toContain('پر');
    const d = hashSteps('linear', 3, [{ name: 'insert', k: 3 }, { name: 'insert', k: 6 }, { name: 'delete', k: 3 }, { name: 'search', k: 6 }]);
    expect(d.at(-1)!.message).toContain('پیدا شد');
  });
});
describe('کاوش‌ها و تمرین درس', () => {
  it('تمرین: ۸۸ و ۵۹', () => {
    const ops = [4, 15, 28, 17, 31, 10, 22, 88, 59].map((k) => ({ name: 'insert', k }));
    const t = hashSteps('linear', 11, ops).at(-1)!.state.slots.map((c) => c[0] ?? '');
    expect(t).toEqual(['22', '88', '', '', '4', '15', '28', '17', '59', '31', '10']);
  });
  it('مثال دوگانه‌ی درس: کلید ۱۴ در جدول ۱۳ خانه', () => {
    expect(probe('double', 13, 14, 0, { c1: 1, c2: 1 })).toBe(1);
    expect(probe('double', 13, 14, 1, { c1: 1, c2: 1 })).toBe(5);
    expect(probe('double', 13, 14, 2, { c1: 1, c2: 1 })).toBe(9);
  });
  it('هر چهار روش با جدول پر، منفی و تکراری کار می‌کنند', () => {
    for (const mode of ['chain', 'linear', 'quadratic', 'double'] as const)
      expect(() => hashSteps(mode, 3, [-5, 7, 7, 1, 2, 3, 4].map((k) => ({ name: 'insert', k })))).not.toThrow();
  });
});
describe('قرمز-سیاه', () => {
  for (const keys of [[], [5], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [10, 9, 8, 7, 6, 5, 4, 3, 2, 1], [10, 20, 30, 15, 25, 5, 1]])
    it(`قاعده‌ها برای ${keys}`, () => {
      const root = rbSteps(keys).at(-1)!.state.root;
      expect(ok(root)).toBe(true);
      expect(root?.red ?? false).toBe(false);
      expect(Number.isNaN(bh(root))).toBe(false);
      expect(inorder(root)).toEqual([...keys].sort((a, b) => a - b));
    });
});
