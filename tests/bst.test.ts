import { describe, expect, it } from 'vitest';
import { bstCode, bstSteps, contains, countNodes, defaultAdd, finalTree, fromSequence, heightOf, inorder, isEntry, isTree, lastLeaf, MAX_NODES, toEntry, type Op, type STree } from '../src/algorithms/bst';

const slideTree = () => fromSequence([28, 20, 34, 17, 25, 30, 70, 19, 22, 32, 50]);
const run = (t: STree, op: Op, v: number) => bstSteps(t, op, v);
const shape = (t: STree): unknown => (t ? [t.label, shape(t.left), shape(t.right)] : null);
const codeText = (op: Op, line: number) => bstCode[op].split('\n')[line - 1]!.trim();

describe('درخت جستجوی دودویی', () => {
  it('درخت شکل درس ساخته می‌شود و میان‌ترتیب مرتب است', () => {
    const t = slideTree();
    expect(shape(t)).toEqual([28, [20, [17, null, [19, null, null]], [25, [22, null, null], null]], [34, [30, null, [32, null, null]], [70, [50, null, null], null]]]);
    expect(inorder(t)).toEqual([17, 19, 20, 22, 25, 28, 30, 32, 34, 50, 70]);
    expect(isTree(t)).toBe(true);
  });

  it('کمینه و بیشینه', () => {
    const t = slideTree();
    expect(run(t, 'min', 0).at(-1)!.state.result).toBe('کمینه: 17');
    expect(run(t, 'max', 0).at(-1)!.state.result).toBe('بیشینه: 70');
    expect(run(null, 'min', 0).at(-1)!.message).toContain('خالی');
    expect(run(fromSequence([5]), 'max', 0).at(-1)!.state.result).toBe('بیشینه: 5');
  });

  it('جستجوی موفق و ناموفق', () => {
    const t = slideTree();
    expect(run(t, 'search', 22).at(-1)!.state.result).toBe('مسیر از ریشه: 28 20 25 22');
    expect(run(t, 'search', 28).at(-1)!.state.result).toBe('مسیر از ریشه: 28');
    expect(run(t, 'search', 51).at(-1)!.state.result).toBe('پیدا نشد (None)');
    expect(run(null, 'search', 1).at(-1)!.state.result).toBe('پیدا نشد (None)');
    expect(run(t, 'search', 22).at(-1)!.state.root).toEqual(t);
  });

  it('درج: خالی، تک‌عضوی، تکراری', () => {
    const one = finalTree(null, 'insert', 7);
    expect(shape(one)).toEqual([7, null, null]);
    expect(shape(finalTree(one, 'insert', 3))).toEqual([7, [3, null, null], null]);
    expect(shape(finalTree(one, 'insert', 9))).toEqual([7, null, [9, null, null]]);
    const dup = run(one, 'insert', 7);
    expect(dup).toHaveLength(1);
    expect(dup[0]!.state.root).toEqual(one);
  });

  it('حذف: برگ، یک بچه (چپ و راست)، دو بچه', () => {
    const t = slideTree();
    expect(inorder(finalTree(t, 'delete', 19))).toEqual([17, 20, 22, 25, 28, 30, 32, 34, 50, 70]);
    expect(shape(finalTree(t, 'delete', 17))).toEqual(shape(fromSequence([28, 20, 34, 19, 25, 30, 70, 22, 32, 50])));
    expect(shape(finalTree(t, 'delete', 30))!).toEqual(shape(fromSequence([28, 20, 34, 17, 25, 32, 70, 19, 22, 50])));
    const two = finalTree(t, 'delete', 20)!;
    expect(two.left!.label).toBe(22);
    expect(inorder(two)).toEqual([17, 19, 22, 25, 28, 30, 32, 34, 50, 70]);
    const rootTwo = finalTree(t, 'delete', 28)!;
    expect(rootTwo.label).toBe(30);
    expect(inorder(rootTwo)).toEqual([17, 19, 20, 22, 25, 30, 32, 34, 50, 70]);
  });

  it('حذف ریشه در حالت‌های خاص و پیدا نشدن', () => {
    expect(finalTree(fromSequence([5]), 'delete', 5)).toBeNull();
    const rootRight = finalTree(fromSequence([5, 8, 9]), 'delete', 5)!;
    expect(shape(rootRight)).toEqual([8, null, [9, null, null]]);
    expect(shape(finalTree(rootRight, 'insert', 1))).toEqual([8, [1, null, null], [9, null, null]]);
    expect(shape(finalTree(fromSequence([5, 2, 1]), 'delete', 5))).toEqual([2, [1, null, null], null]);
    const none = run(slideTree(), 'delete', 99);
    expect(none.at(-1)!.state.result).toContain('حذفی انجام نشد');
    expect(none.at(-1)!.state.root).toEqual(slideTree());
    expect(run(null, 'delete', 1).at(-1)!.state.root).toBeNull();
  });

  it('ارتفاع: نمونه‌های درس', () => {
    expect(heightOf(fromSequence([5, 3, 10, 1, 4, 8, 15]))).toBe(2);
    expect(heightOf(fromSequence([5, 4, 10, 3, 1, 8, 15]))).toBe(3);
    for (const order of [[1, 3, 4, 5, 8, 10, 15], [15, 10, 8, 5, 4, 3, 1], [1, 15, 3, 10, 4, 8, 5]]) expect(heightOf(fromSequence(order))).toBe(6);
    expect(heightOf(null)).toBe(-1);
  });

  it('عمل‌های تصادفی با مدل مجموعه برابرند و ساختار درست می‌ماند', () => {
    let seed = 12345;
    const rnd = (n: number) => (seed = (seed * 1103515245 + 12345) % 2147483648) % n;
    let tree: STree = null;
    const model = new Set<number>();
    for (let i = 0; i < 600; i += 1) {
      const v = rnd(40) - 5;
      const pick = rnd(3);
      if (pick === 0 && countNodes(tree) < MAX_NODES) { tree = finalTree(tree, 'insert', v); model.add(v); }
      else if (pick === 1) { tree = finalTree(tree, 'delete', v); model.delete(v); }
      else expect(run(tree, 'search', v).at(-1)!.state.result.startsWith('مسیر')).toBe(model.has(v));
      expect(inorder(tree)).toEqual([...model].sort((a, b) => a - b));
      expect(isTree(tree)).toBe(true);
      expect(contains(tree, v)).toBe(model.has(v));
    }
  });

  it('شناسه‌ی گره‌ها یکتا و خط کد درست است', () => {
    const t = slideTree();
    const cases: [Op, number][] = [['search', 22], ['search', 99], ['insert', 21], ['delete', 28], ['delete', 17], ['delete', 70], ['min', 0], ['max', 0]];
    for (const [op, v] of cases) {
      const steps = run(t, op, v);
      for (const s of steps) {
        const ids: number[] = [];
        const walk = (n: STree) => { if (n) { ids.push(n.id); walk(n.left); walk(n.right); } };
        walk(s.state.root);
        expect(new Set(ids).size).toBe(ids.length);
        if (s.codeLine > 0) expect(codeText(op, s.codeLine).length).toBeGreaterThan(0);
        for (const h of s.highlight) expect(Number.isInteger(Number(h))).toBe(true);
      }
    }
    const lines = (op: Op, v: number) => new Set(run(t, op, v).map((s) => (s.codeLine ? codeText(op, s.codeLine) : '')));
    expect(lines('insert', 21).has('node.leftChild = Node(value, node)') || lines('insert', 21).has('node.rightChild = Node(value, node)')).toBe(true);
    expect(lines('delete', 28).has('node.label = newNode.label')).toBe(true);
    expect(lines('delete', 28).has('newNode.parent = oldNode.parent')).toBe(true);
    expect(lines('search', 99).has('return node')).toBe(true);
    expect(codeText('insert', run(null, 'insert', 1)[0]!.codeLine)).toBe('def __init__(self, label, parent):');
  });

  it('اعتبارسنجی داده‌ی ذخیره‌شده', () => {
    expect(isTree(null)).toBe(true);
    expect(isTree('x')).toBe(false);
    expect(isTree({ id: 1, label: 5, left: { id: 2, label: 9, left: null, right: null }, right: null })).toBe(false);
    expect(isTree({ id: 1, label: 5, left: { id: 1, label: 3, left: null, right: null }, right: null })).toBe(false);
    expect(isTree({ id: 1, label: 5000, left: null, right: null })).toBe(false);
    expect(isTree({ id: 1, label: 5, left: null })).toBe(false);
  });
});

describe('پیمایش‌ها', () => {
  const slide = () => fromSequence([28, 20, 34, 17, 25, 30, 70, 19, 22, 32, 50]);
  const printed = (t: STree, op: Op) => run(t, op, 0).at(-1)!.state.result.replace('خروجی: ', '');
  it('ترتیب خروجی', () => {
    expect(printed(slide(), 'preorder')).toBe('28 20 17 19 25 22 34 30 32 70 50');
    expect(printed(slide(), 'inorder')).toBe('17 19 20 22 25 28 30 32 34 50 70');
    expect(printed(slide(), 'postorder')).toBe('19 17 22 25 20 32 30 50 70 34 28');
  });
  it('میان‌ترتیب مرتب است؛ حالت‌های مرزی', () => {
    expect(printed(fromSequence([15, 10, 8, 5, 4, 3, 1]), 'inorder')).toBe('1 3 4 5 8 10 15');
    expect(printed(fromSequence([7]), 'preorder')).toBe('7');
    expect(printed(fromSequence([7]), 'postorder')).toBe('7');
    for (const op of ['preorder', 'inorder', 'postorder'] as Op[]) {
      const empty = run(null, op, 0);
      expect(empty.at(-1)!.state.result).toBe('');
      expect(empty.at(-1)!.message).toContain('تمام شد');
    }
  });
  it('درخت دست‌نخورده، پشته‌ی فراخوانی خالی در پایان، خط کد و شناسه‌ها درست', () => {
    const t = slide();
    for (const op of ['preorder', 'inorder', 'postorder'] as Op[]) {
      const steps = run(t, op, 0);
      expect(steps.at(-1)!.state.calls).toEqual([]);
      expect(steps.at(-1)!.state.path).toHaveLength(11);
      for (const s of steps) {
        expect(s.state.root).toBe(t);
        if (s.codeLine > 0) expect(codeText(op, s.codeLine).length).toBeGreaterThan(0);
        expect(s.state.calls!.length).toBeLessThanOrEqual(heightOf(t) + 1);
      }
      const lines = new Set(steps.map((s) => (s.codeLine ? codeText(op, s.codeLine) : '')));
      expect(lines.has('print(node.label)') && lines.has('return') && lines.has('if node is None:')).toBe(true);
    }
    expect(codeText('inorder', run(t, 'inorder', 0).find((s) => s.message.includes('چاپ'))!.codeLine)).toBe('print(node.label)');
  });
});

describe('درج پیش‌فرض صفحه', () => {
  it('برداشتن آخرین برگ و درج دوباره‌اش همان درخت را می‌سازد', () => {
    const trees = [slideTreeFor(), fromSequence([5]), fromSequence([1, 3, 4, 5, 8, 10, 15]), fromSequence([15, 10, 8, 5, 4, 3, 1]), fromSequence([1, 15, 3, 10, 4, 8, 5]), fromSequence([8, 3, 10, 1, 6])];
    for (const t of trees) {
      const add = lastLeaf(t)!;
      expect(countNodes(add.before)).toBe(countNodes(t) - 1);
      expect(shape(finalTree(add.before, 'insert', add.value))).toEqual(shape(t));
    }
    expect(lastLeaf(null)).toBeNull();
    expect(lastLeaf(fromSequence([5]))!.before).toBeNull();
  });
  it('آخرین گره‌ی درخت مثال ۵۰ است و ذخیره‌ی قدیمی هم خوانده می‌شود', () => {
    expect(lastLeaf(slideTreeFor())!.value).toBe(50);
    const legacy = toEntry(slideTreeFor());
    expect(legacy.add).toBeNull();
    expect(defaultAdd(legacy)!.value).toBe(50);
    expect(toEntry(null)).toEqual({ tree: null, add: null });
    const entry = { tree: fromSequence([4, 2]), add: { before: fromSequence([4]), value: 2 } };
    expect(isEntry(entry)).toBe(true);
    expect(toEntry(entry)).toEqual(entry);
    expect(isEntry({ tree: fromSequence([4]), add: { before: 'x', value: 2 } })).toBe(false);
    expect(isEntry({ tree: 'x' })).toBe(false);
    expect(isEntry(null)).toBe(false);
    expect(defaultAdd({ tree: null, add: null })).toBeNull();
  });
});
function slideTreeFor() { return fromSequence([28, 20, 34, 17, 25, 30, 70, 19, 22, 32, 50]); }
