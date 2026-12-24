export type AvlNode = { id: number; key: number; height: number; left: AvlTree; right: AvlTree };
export type AvlTree = AvlNode | null;
export type BTreeNode = { keys: number[]; children: BTreeNode[] };
export type BTree = BTreeNode | null;
export type TreeKind = 'avl' | 'b-tree';
export type TreeOperation = 'insert' | 'delete';
export type TreeStep<T> = { tree: T; message: string; highlight?: number };

export const MAX_BALANCED_KEYS = 31;
export const B_TREE_MIN_DEGREE = 2;
const INITIAL_VALUES = [30, 20, 40, 10, 25, 35, 50, 5, 15, 22, 27];

const height = (node: AvlTree) => node?.height ?? 0;
const updateHeight = (node: AvlNode) => {
  node.height = 1 + Math.max(height(node.left), height(node.right));
};
const balance = (node: AvlNode) => height(node.left) - height(node.right);
const cloneAvl = (node: AvlTree): AvlTree => node ? {
  id: node.id, key: node.key, height: node.height,
  left: cloneAvl(node.left), right: cloneAvl(node.right),
} : null;
const cloneBTree = (node: BTree): BTree => node ? ({
  keys: [...node.keys], children: node.children.map((child) => cloneBTree(child)!),
}) : null;

export function avlFromSequence(values: number[]): AvlTree {
  let root: AvlTree = null;
  for (const value of values) root = applyAvl(root, 'insert', value, { next: maxAvlId(root) + 1 }, []);
  return root;
}

function maxAvlId(node: AvlTree): number {
  return node ? Math.max(node.id, maxAvlId(node.left), maxAvlId(node.right)) : 0;
}

function rotateRight(root: AvlNode): AvlNode {
  const pivot = root.left!;
  root.left = pivot.right;
  pivot.right = root;
  updateHeight(root);
  updateHeight(pivot);
  return pivot;
}

function rotateLeft(root: AvlNode): AvlNode {
  const pivot = root.right!;
  root.right = pivot.left;
  pivot.left = root;
  updateHeight(root);
  updateHeight(pivot);
  return pivot;
}

function applyAvl(root: AvlTree, operation: TreeOperation, key: number, ids: { next: number }, rotations: string[]): AvlTree {
  if (!root) return operation === 'insert' ? { id: ids.next++, key, height: 1, left: null, right: null } : null;
  if (operation === 'insert') {
    if (key < root.key) root.left = applyAvl(root.left, operation, key, ids, rotations);
    else if (key > root.key) root.right = applyAvl(root.right, operation, key, ids, rotations);
    else return root;
  } else {
    if (key < root.key) root.left = applyAvl(root.left, operation, key, ids, rotations);
    else if (key > root.key) root.right = applyAvl(root.right, operation, key, ids, rotations);
    else if (!root.left || !root.right) return root.left ?? root.right;
    else {
      let successor = root.right;
      while (successor.left) successor = successor.left;
      root.key = successor.key;
      root.right = applyAvl(root.right, 'delete', successor.key, ids, rotations);
    }
  }

  updateHeight(root);
  const factor = balance(root);
  if (factor > 1 && balance(root.left!) >= 0) {
    rotations.push('چرخش راست (LL)');
    return rotateRight(root);
  }
  if (factor > 1 && balance(root.left!) < 0) {
    rotations.push('چرخش چپ-راست (LR)');
    root.left = rotateLeft(root.left!);
    return rotateRight(root);
  }
  if (factor < -1 && balance(root.right!) <= 0) {
    rotations.push('چرخش چپ (RR)');
    return rotateLeft(root);
  }
  if (factor < -1 && balance(root.right!) > 0) {
    rotations.push('چرخش راست-چپ (RL)');
    root.right = rotateRight(root.right!);
    return rotateLeft(root);
  }
  return root;
}

function avlContains(root: AvlTree, key: number): boolean {
  return root ? root.key === key || avlContains(key < root.key ? root.left : root.right, key) : false;
}

export function avlSteps(tree: AvlTree, operation: TreeOperation, key: number): TreeStep<AvlTree>[] {
  const steps: TreeStep<AvlTree>[] = [];
  let node = tree;
  while (node) {
    steps.push({ tree: cloneAvl(tree), message: `${key} با ${node.key} مقایسه می‌شود؛ ${key === node.key ? 'گره پیدا شد.' : `به زیر‌درخت ${key < node.key ? 'چپ' : 'راست'} می‌رویم.`}`, highlight: node.key });
    if (node.key === key) break;
    node = key < node.key ? node.left : node.right;
  }

  if (operation === 'insert' && avlContains(tree, key)) {
    steps.push({ tree: cloneAvl(tree), message: `${key} از قبل در درخت است؛ مقدار تکراری درج نشد.` });
    return steps;
  }
  if (operation === 'delete' && !avlContains(tree, key)) {
    steps.push({ tree: cloneAvl(tree), message: `${key} در درخت نیست؛ تغییری انجام نشد.` });
    return steps;
  }

  const rotations: string[] = [];
  const root = applyAvl(cloneAvl(tree), operation, key, { next: maxAvlId(tree) + 1 }, rotations);
  const action = operation === 'insert' ? `درج ${key}` : `حذف ${key}`;
  steps.push({
    tree: root,
    message: rotations.length ? `${action} انجام شد؛ برای حفظ توازن ${rotations.join(' و ')} انجام شد.` : `${action} انجام شد؛ درخت متوازن است.`,
    highlight: root?.key,
  });
  return steps;
}

export function bTreeFromSequence(values: number[]): BTree {
  let root: BTreeNode = { keys: [], children: [] };
  for (const value of values) root = insertBTree(root, value, () => undefined);
  return root;
}

function emitBTree(root: BTreeNode, message: string, steps: TreeStep<BTree>[]) {
  steps.push({ tree: cloneBTree(root), message });
}

function splitChild(parent: BTreeNode, index: number, root: BTreeNode, steps: TreeStep<BTree>[]) {
  const child = parent.children[index]!;
  const right: BTreeNode = {
    keys: child.keys.splice(B_TREE_MIN_DEGREE),
    children: child.children.length ? child.children.splice(B_TREE_MIN_DEGREE) : [],
  };
  const middle = child.keys.pop()!;
  parent.keys.splice(index, 0, middle);
  parent.children.splice(index + 1, 0, right);
  emitBTree(root, `گره‌ی پر شکافته شد؛ ${middle} به پدر رفت.`, steps);
}

function insertNonFull(node: BTreeNode, key: number, root: BTreeNode, steps: TreeStep<BTree>[]) {
  let index = node.keys.length - 1;
  if (node.children.length === 0) {
    while (index >= 0 && key < node.keys[index]!) index -= 1;
    node.keys.splice(index + 1, 0, key);
    emitBTree(root, `${key} در برگ درج شد.`, steps);
    return;
  }
  while (index >= 0 && key < node.keys[index]!) index -= 1;
  index += 1;
  emitBTree(root, `برای درج ${key} به فرزند ${index + 1} می‌رویم.`, steps);
  if (node.children[index]!.keys.length === 2 * B_TREE_MIN_DEGREE - 1) {
    splitChild(node, index, root, steps);
    if (key > node.keys[index]!) index += 1;
  }
  insertNonFull(node.children[index]!, key, root, steps);
}

function insertBTree(node: BTreeNode, key: number, emit: (root: BTreeNode, message: string) => void): BTreeNode {
  const root = node;
  const temporarySteps: TreeStep<BTree>[] = [];
  let current = root;
  if (current.keys.length === 2 * B_TREE_MIN_DEGREE - 1) {
    current = { keys: [], children: [current] };
    splitChild(current, 0, current, temporarySteps);
  }
  insertNonFull(current, key, current, temporarySteps);
  for (const step of temporarySteps) emit(current, step.message);
  return current;
}

function findKey(node: BTreeNode, key: number): number {
  let index = 0;
  while (index < node.keys.length && node.keys[index]! < key) index += 1;
  return index;
}

function predecessor(node: BTreeNode): number {
  let current = node;
  while (current.children.length) current = current.children.at(-1)!;
  return current.keys.at(-1)!;
}

function successor(node: BTreeNode): number {
  let current = node;
  while (current.children.length) current = current.children[0]!;
  return current.keys[0]!;
}

function borrowFromPrevious(parent: BTreeNode, index: number) {
  const child = parent.children[index]!;
  const sibling = parent.children[index - 1]!;
  child.keys.unshift(parent.keys[index - 1]!);
  if (sibling.children.length) child.children.unshift(sibling.children.pop()!);
  parent.keys[index - 1] = sibling.keys.pop()!;
}

function borrowFromNext(parent: BTreeNode, index: number) {
  const child = parent.children[index]!;
  const sibling = parent.children[index + 1]!;
  child.keys.push(parent.keys[index]!);
  if (sibling.children.length) child.children.push(sibling.children.shift()!);
  parent.keys[index] = sibling.keys.shift()!;
}

function mergeChildren(parent: BTreeNode, index: number) {
  const child = parent.children[index]!;
  const sibling = parent.children[index + 1]!;
  child.keys.push(parent.keys[index]!, ...sibling.keys);
  child.children.push(...sibling.children);
  parent.keys.splice(index, 1);
  parent.children.splice(index + 1, 1);
}

function removeBTree(node: BTreeNode, key: number, root: BTreeNode, steps: TreeStep<BTree>[]): boolean {
  const index = findKey(node, key);
  if (index < node.keys.length && node.keys[index] === key) {
    if (!node.children.length) {
      node.keys.splice(index, 1);
      emitBTree(root, `${key} از برگ حذف شد.`, steps);
    } else if (node.children[index]!.keys.length >= B_TREE_MIN_DEGREE) {
      const previous = predecessor(node.children[index]!);
      node.keys[index] = previous;
      emitBTree(root, `${key} با پیشین‌ترتیب ${previous} جایگزین می‌شود.`, steps);
      removeBTree(node.children[index]!, previous, root, steps);
    } else if (node.children[index + 1]!.keys.length >= B_TREE_MIN_DEGREE) {
      const next = successor(node.children[index + 1]!);
      node.keys[index] = next;
      emitBTree(root, `${key} با پسین‌ترتیب ${next} جایگزین می‌شود.`, steps);
      removeBTree(node.children[index + 1]!, next, root, steps);
    } else {
      mergeChildren(node, index);
      emitBTree(root, `دو فرزند ادغام شدند و ${key} از گره‌ی داخلی حذف شد.`, steps);
      removeBTree(node.children[index]!, key, root, steps);
    }
    return true;
  }
  if (!node.children.length) return false;

  let childIndex = index;
  if (node.children[childIndex]!.keys.length === B_TREE_MIN_DEGREE - 1) {
    if (childIndex > 0 && node.children[childIndex - 1]!.keys.length >= B_TREE_MIN_DEGREE) {
      borrowFromPrevious(node, childIndex);
      emitBTree(root, 'یک کلید از خواهر/برادر چپ قرض گرفته شد.', steps);
    } else if (childIndex < node.keys.length && node.children[childIndex + 1]!.keys.length >= B_TREE_MIN_DEGREE) {
      borrowFromNext(node, childIndex);
      emitBTree(root, 'یک کلید از خواهر/برادر راست قرض گرفته شد.', steps);
    } else if (childIndex < node.keys.length) {
      mergeChildren(node, childIndex);
      emitBTree(root, 'فرزند کم‌کلید با خواهر/برادر راست ادغام شد.', steps);
    } else {
      mergeChildren(node, childIndex - 1);
      childIndex -= 1;
      emitBTree(root, 'فرزند کم‌کلید با خواهر/برادر چپ ادغام شد.', steps);
    }
  }
  return removeBTree(node.children[childIndex]!, key, root, steps);
}

export function bTreeSteps(tree: BTree, operation: TreeOperation, key: number): TreeStep<BTree>[] {
  const steps: TreeStep<BTree>[] = [];
  let root: BTreeNode = cloneBTree(tree) ?? { keys: [], children: [] };
  let result: BTree = root;
  const allKeys = bTreeKeys(tree);
  if (operation === 'insert' && allKeys.includes(key)) {
    return [{ tree: cloneBTree(tree), message: `${key} از قبل در درخت است؛ مقدار تکراری درج نشد.` }];
  }
  if (operation === 'delete' && !allKeys.includes(key)) {
    return [{ tree: cloneBTree(tree), message: `${key} در درخت نیست؛ تغییری انجام نشد.` }];
  }

  if (operation === 'insert') {
    const maxSteps: TreeStep<BTree>[] = [];
    if (root.keys.length === 2 * B_TREE_MIN_DEGREE - 1) {
      root = { keys: [], children: [root] };
      splitChild(root, 0, root, maxSteps);
    }
    insertNonFull(root, key, root, maxSteps);
    steps.push(...maxSteps);
  } else {
    removeBTree(root, key, root, steps);
    result = root.keys.length === 0 ? root.children[0] ?? null : root;
    if (steps.length) steps[steps.length - 1] = { tree: cloneBTree(result), message: steps.at(-1)!.message };
  }
  if (!steps.length) steps.push({ tree: cloneBTree(result), message: `${key} درج شد.` });
  return steps;
}

export function bTreeKeys(tree: BTree): number[] {
  if (!tree) return [];
  if (!tree.children.length) return [...tree.keys];
  return tree.keys.flatMap((key, index) => [...bTreeKeys(tree.children[index]!), key]).concat(bTreeKeys(tree.children.at(-1)!));
}

export function avlKeys(tree: AvlTree): number[] {
  return tree ? [...avlKeys(tree.left), tree.key, ...avlKeys(tree.right)] : [];
}

export function initialValues() {
  return [...INITIAL_VALUES];
}

export function isAvlTree(tree: AvlTree): boolean {
  const ids = new Set<number>();
  const check = (node: AvlTree, low: number, high: number): number => {
    if (!node) return 0;
    if (!Number.isInteger(node.key) || node.key <= low || node.key >= high || ids.has(node.id)) return NaN;
    ids.add(node.id);
    const left = check(node.left, low, node.key);
    const right = check(node.right, node.key, high);
    if (!Number.isFinite(left) || !Number.isFinite(right) || Math.abs(left - right) > 1 || node.height !== Math.max(left, right) + 1) return NaN;
    return node.height;
  };
  return Number.isFinite(check(tree, -Infinity, Infinity));
}

export function isBTree(tree: BTree): boolean {
  if (!tree) return true;
  let leafDepth: number | undefined;
  const check = (node: BTreeNode, depth: number, root: boolean, low: number, high: number): boolean => {
    if (!Array.isArray(node.keys) || !Array.isArray(node.children) || node.keys.length > 2 * B_TREE_MIN_DEGREE - 1) return false;
    if (!root && node.keys.length < B_TREE_MIN_DEGREE - 1) return false;
    if (root && node.children.length && node.keys.length === 0) return false;
    if (node.children.length !== 0 && node.children.length !== node.keys.length + 1) return false;
    if (node.keys.some((key, i) => !Number.isInteger(key) || key <= (i ? node.keys[i - 1]! : low) || key >= (i + 1 < node.keys.length ? node.keys[i + 1]! : high))) return false;
    if (node.keys[0]! <= low || node.keys.at(-1)! >= high) return false;
    if (!node.children.length) {
      if (leafDepth === undefined) leafDepth = depth;
      return leafDepth === depth;
    }
    return node.children.every((child, i) => check(child, depth + 1, false,
      i === 0 ? low : node.keys[i - 1]!,
      i === node.keys.length ? high : node.keys[i]!));
  };
  return check(tree, 0, true, -Infinity, Infinity);
}
