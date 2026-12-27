import { describe, expect, it } from 'vitest';
import { hashSteps, probe } from '../src/algorithms/hash';
import { rbRun, rbSteps, type RB, type RBOp } from '../src/algorithms/redBlack';
const bh = (n?: RB): number => (n ? (bh(n.l) === bh(n.r) ? bh(n.l) : NaN) + (n.red ? 0 : 1) : 0);
const ok = (n?: RB): boolean => !n || (!(n.red && (n.l?.red || n.r?.red)) && ok(n.l) && ok(n.r));
const inorder = (n?: RB): number[] => (n ? [...inorder(n.l), n.k, ...inorder(n.r)] : []);
describe('درهم‌سازی', () => {
  it('زنجیره و کاوش خطی', () => {
    expect(hashSteps('chain', 3, [{ name: 'insert', k: 3 }, { name: 'insert', k: 6 }]).at(-1)!.state.slots[0]).toEqual(['6', '3']);
    const s = hashSteps('linear', 3, [3, 6, 9].map((k) => ({ name: 'insert', k })).concat({ name: 'insert', k: 12 }));
    expect(s.at(-1)!.state.slots).toEqual([['3'], ['6'], ['9']]);
    expect(s.at(-1)!.message).toContain('overflow');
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
  it('مثال دوگانه: ۱۴ در خانه‌ی ۹ می‌نشیند', () => {
    const ops = [79, 69, 72, 98, 50, 14].map((k) => ({ name: 'insert', k }));
    const t = hashSteps('double', 13, ops).at(-1)!.state.slots;
    expect([t[1], t[4], t[5], t[7], t[9], t[11]]).toEqual([['79'], ['69'], ['98'], ['72'], ['14'], ['50']]);
  });
  it('overflow با خانه‌ی آزاد در کاوش درجه‌دوم درست گزارش می‌شود', () => {
    const s = hashSteps('quadratic', 7, [0, 7, 14, 21, 28].map((k) => ({ name: 'insert', k })));
    expect(s.at(-1)!.message).toContain('خانه‌ی آزاد');
    expect(s.at(-1)!.message).not.toContain('جدول پر است');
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

describe('حذف قرمز-سیاه', () => {
  it('۲۰۰ دنباله‌ی تصادفی: قاعده‌ها پس از هر دستور برقرار است', () => {
    let seed = 7; const rnd = (n: number) => ((seed = (seed * 1103515245 + 12345) % 2147483648) % n);
    for (let t = 0; t < 200; t++) {
      const ops: RBOp[] = Array.from({ length: 30 }, () => ({ name: rnd(3) ? 'insert' : 'delete', k: rnd(20) }));
      const set = new Set<number>(); const steps = rbRun(ops);
      for (const o of ops) o.name === 'insert' ? set.add(o.k) : set.delete(o.k);
      const root = steps.at(-1)!.state.root;
      expect(root?.red ?? false).toBe(false);
      expect(ok(root)).toBe(true);
      expect(Number.isNaN(bh(root))).toBe(false);
      expect(inorder(root)).toEqual([...set].sort((a, b) => a - b));
    }
  });
  it('حذف کلید ناموجود، ریشه و تنها گره', () => {
    expect(rbRun([{ name: 'delete', k: 1 }]).at(-1)!.message).toContain('نیست');
    expect(rbRun([{ name: 'insert', k: 1 }, { name: 'delete', k: 1 }]).at(-1)!.state.root).toBeUndefined();
  });
});

describe('خط کد', () => {
  it('هر مرحله‌ی درج و حذف خط معتبر دارد', () => {
    const ops: RBOp[] = [10, 20, 30, 15, 25, 5, 1].map((k) => ({ name: 'insert', k }));
    const steps = rbRun([...ops, { name: 'delete', k: 20 }, { name: 'delete', k: 10 }]);
    for (const s of steps) expect(s.codeLine).toBeGreaterThan(0);
  });
});

describe('اجرای یک دستور روی درخت موجود', () => {
  it('فقط مرحله‌های دستور آخر ثبت می‌شود', () => {
    const before: RBOp[] = [1, 2, 3].map((k) => ({ name: 'insert', k }));
    const steps = rbRun([...before, { name: 'insert', k: 4 }], 3);
    expect(steps[0]!.message).toContain('4');
    expect(steps[0]!.state.root?.k).toBe(2);
  });
});

describe('مرحله‌های روانِ درخت قرمز-سیاه', () => {
  it('مسیر جستجو، جدا بودن رنگ از چرخش و سیاهِ اضافه نشان داده می‌شوند', () => {
    const ops: RBOp[] = [10, 20, 30, 15, 25, 5, 1].map((k) => ({ name: 'insert', k }));
    const ins = rbRun([...ops, { name: 'insert', k: 27 }], ops.length);
    expect(ins.filter((s) => s.state.incoming).length).toBeGreaterThan(1);
    const del = rbRun([...ops, { name: 'delete', k: 30 }], ops.length);
    expect(del.some((s) => s.state.doomed === 30)).toBe(true);
    expect(rbRun([...ops, { name: 'delete', k: 15 }, { name: 'delete', k: 10 }], ops.length).some((s) => s.state.extra)).toBe(true);
    expect(del.at(-1)!.state.extra).toBeUndefined();
  });
});
