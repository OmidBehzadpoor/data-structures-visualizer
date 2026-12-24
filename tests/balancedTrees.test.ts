import { describe, expect, it } from 'vitest';
import {
  avlFromSequence, avlKeys, avlSteps, bTreeFromSequence, bTreeKeys, bTreeSteps, isAvlTree, isBTree,
  type AvlTree, type BTree, type TreeOperation,
} from '../src/algorithms/balancedTrees';

const applyAvl = (tree: AvlTree, operation: TreeOperation, key: number) => avlSteps(tree, operation, key).at(-1)!.tree;
const applyBTree = (tree: BTree, operation: TreeOperation, key: number) => bTreeSteps(tree, operation, key).at(-1)!.tree;

describe('درخت AVL و B', () => {
  it('چرخش‌های چهارگانه‌ی AVL شکل متوازن می‌سازند', () => {
    for (const values of [[30, 20, 10], [10, 20, 30], [30, 10, 20], [10, 30, 20]]) {
      const tree = avlFromSequence(values);
      expect(tree?.key).toBe(20);
      expect(isAvlTree(tree)).toBe(true);
      expect(avlKeys(tree)).toEqual([10, 20, 30]);
    }
    expect(avlSteps(avlFromSequence([30, 20, 40, 10, 25]), 'insert', 5).at(-1)!.message).toContain('چرخش');
  });

  it('درج تکراری و حذف ناموجود در AVL ساختار را تغییر نمی‌دهند', () => {
    const tree = avlFromSequence([8, 4, 12]);
    expect(avlKeys(applyAvl(tree, 'insert', 8))).toEqual([4, 8, 12]);
    expect(avlKeys(applyAvl(tree, 'delete', 99))).toEqual([4, 8, 12]);
    expect(isAvlTree(applyAvl(tree, 'delete', 8))).toBe(true);
  });

  it('شکافتن ریشه و درج مرتب در درخت B معتبر می‌ماند', () => {
    let tree: BTree = null;
    for (let key = 1; key <= 60; key += 1) {
      tree = applyBTree(tree, 'insert', key);
      expect(isBTree(tree)).toBe(true);
      expect(bTreeKeys(tree)).toEqual(Array.from({ length: key }, (_, i) => i + 1));
    }
    expect(bTreeSteps(tree, 'insert', 31).at(-1)!.message).toContain('تکراری');
  });

  it('حذف درخت B قرض‌گرفتن، ادغام و کوچک‌شدن ریشه را حفظ می‌کند', () => {
    let tree = bTreeFromSequence(Array.from({ length: 60 }, (_, i) => i + 1));
    const expected = new Set(Array.from({ length: 60 }, (_, i) => i + 1));
    for (const key of [1, 2, 10, 30, 59, 60, 25, 26, 27, 28, 29]) {
      const steps = bTreeSteps(tree, 'delete', key);
      tree = steps.at(-1)!.tree;
      expected.delete(key);
      expect(isBTree(tree)).toBe(true);
      expect(bTreeKeys(tree)).toEqual([...expected]);
    }
    for (const key of [...expected]) tree = applyBTree(tree, 'delete', key);
    expect(tree).toBeNull();
    expect(isBTree(tree)).toBe(true);
  });

  it('دنباله‌ی مختلط عملیات، کلیدهای مرتب را با مدل مرجع نگه می‌دارد', () => {
    let avl: AvlTree = null;
    let btree: BTree = null;
    const expected = new Set<number>();
    let seed = 8723;
    const random = (limit: number) => (seed = (seed * 1664525 + 1013904223) >>> 0) % limit;
    for (let i = 0; i < 300; i += 1) {
      const key = random(81) - 40;
      const operation = random(2) ? 'insert' : 'delete';
      avl = applyAvl(avl, operation, key);
      btree = applyBTree(btree, operation, key);
      if (operation === 'insert') expected.add(key);
      else expected.delete(key);
      const sorted = [...expected].sort((a, b) => a - b);
      expect(avlKeys(avl)).toEqual(sorted);
      expect(bTreeKeys(btree)).toEqual(sorted);
      expect(isAvlTree(avl)).toBe(true);
      expect(isBTree(btree)).toBe(true);
    }
  });
});
