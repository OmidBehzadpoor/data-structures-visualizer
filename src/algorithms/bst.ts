import type { Step } from './types';

export type STree = { id: number; label: number; left: STree | null; right: STree | null } | null;
export type Op = 'insert' | 'search' | 'delete' | 'min' | 'max' | 'preorder' | 'inorder' | 'postorder';
export type TraversalOp = 'preorder' | 'inorder' | 'postorder';
export const traversalOps: TraversalOp[] = ['preorder', 'inorder', 'postorder'];
export type BstState = { root: STree; path: number[]; result: string; calls?: number[] };

export const MAX_NODES = 15;
export const MAX_ABS = 999;

const nodeClass = `class Node:
    def __init__(self, label, parent):
        self.label = label
        self.parent = parent
        self.leftChild = None
        self.rightChild = None

    def __str__(self): # Returns the path from root to node
        if self.parent:
            return str(self.parent) + " " + str(self.label)
        else:
            return str(self.label)`;

const searchFn = `def search(node, label):
    if node is None or node.label == label:
        return node
    elif node.label > label:
        return search(node.leftChild, label)
    else:
        return search(node.rightChild, label)`;

const insertFn = `def insert(node, value):
    if (value < node.label):
        if (node.leftChild != None):
            insert(node.leftChild, value)
        else:
            node.leftChild = Node(value, node)
    else:
        if (node.rightChild != None):
            insert(node.rightChild, value)
        else:
            node.rightChild = Node(value, node)`;

const minFn = `def findMin(node):
    if node.leftChild is None:
        return node
    else:
        return findMin(node.leftChild)`;

const maxFn = `def findMax(node):
    if node.rightChild is None:
        return node
    else:
        return findMax(node.rightChild)`;

const deleteFn = `def replaceNodeInParent(oldNode, newNode):
    if root == oldNode:
        root = newNode
    if oldNode.parent: #oldNode is not root
        if oldNode == oldNode.parent.leftChild:
            oldNode.parent.leftChild = newNode
        else:
            oldNode.parent.rightChild = newNode

    if newNode:
        newNode.parent = oldNode.parent


def delete(node, value):
    if node is None:
        return

    if node.label < value:
        delete(node.rightChild, value)
    elif node.label > value:
        delete(node.leftChild, value)
    else: # node to be deleted is found
        if node.leftChild and node.rightChild: #has 2 children
            newNode = findMin(node.rightChild)
            node.label = newNode.label
            delete(newNode, newNode.label) #delete the new node
        elif node.leftChild:
            replaceNodeInParent(node, node.leftChild)
        else:
            replaceNodeInParent(node, node.rightChild)
            # This works when node.rightChild is also None`;

const traversalFn = (name: TraversalOp, body: string[]) => `def ${name}(node):
    if node is None:
        return
${body.map((l) => `    ${l}`).join('\n')}`;

export const bstCode: Record<Op, string> = {
  preorder: traversalFn('preorder', ['print(node.label)', 'preorder(node.leftChild)', 'preorder(node.rightChild)']),
  inorder: traversalFn('inorder', ['inorder(node.leftChild)', 'print(node.label)', 'inorder(node.rightChild)']),
  postorder: traversalFn('postorder', ['postorder(node.leftChild)', 'postorder(node.rightChild)', 'print(node.label)']),
  search: `${nodeClass}\n\n${searchFn}`,
  insert: `${nodeClass}\n\n${insertFn}`,
  min: `${minFn}\n\n\n${maxFn}`,
  max: `${minFn}\n\n\n${maxFn}`,
  delete: `${deleteFn}\n\n\n${minFn}`,
};

// شماره‌ی خط یک دستور در کد نمایش‌داده‌شده
const lineOf = (op: Op, text: string, nth = 1): number => {
  let seen = 0;
  const lines = bstCode[op].split('\n');
  for (let i = 0; i < lines.length; i += 1) if (lines[i]!.trim() === text && (seen += 1) === nth) return i + 1;
  throw new Error(`خط «${text}» در کد نیست`);
};

type RN = { id: number; label: number; parent: RN | null; left: RN | null; right: RN | null };

function build(t: STree, parent: RN | null = null): RN | null {
  if (!t) return null;
  const n: RN = { id: t.id, label: t.label, parent, left: null, right: null };
  n.left = build(t.left, n);
  n.right = build(t.right, n);
  return n;
}
const snap = (n: RN | null): STree => (n ? { id: n.id, label: n.label, left: snap(n.left), right: snap(n.right) } : null);

export const inorder = (t: STree): number[] => (t ? [...inorder(t.left), t.label, ...inorder(t.right)] : []);
export const countNodes = (t: STree): number => (t ? 1 + countNodes(t.left) + countNodes(t.right) : 0);
export const heightOf = (t: STree): number => (t ? 1 + Math.max(heightOf(t.left), heightOf(t.right)) : -1);
const maxId = (t: STree): number => (t ? Math.max(t.id, maxId(t.left), maxId(t.right)) : 0);

// برای ذخیره‌شده‌های دست‌خورده: ساختار، یکتایی شناسه‌ها و ترتیب د.د.ج بررسی می‌شود
export function isTree(v: unknown): boolean {
  const ids = new Set<number>();
  const ok = (t: unknown, lo: number, hi: number, depth: number): boolean => {
    if (t === null) return true;
    if (typeof t !== 'object' || depth > MAX_NODES || ids.size >= MAX_NODES) return false;
    const n = t as Record<string, unknown>;
    if (!Number.isInteger(n.id) || !Number.isInteger(n.label) || ids.has(n.id as number)) return false;
    const label = n.label as number;
    if (Math.abs(label) > MAX_ABS || label <= lo || label >= hi) return false;
    ids.add(n.id as number);
    return ok(n.left, lo, label, depth + 1) && ok(n.right, label, hi, depth + 1);
  };
  return ok(v, -Infinity, Infinity, 1);
}

export const contains = (t: STree, v: number): boolean => (t ? t.label === v || contains(v < t.label ? t.left : t.right, v) : false);

const traversalName: Record<TraversalOp, string> = { preorder: 'پیش‌ترتیب', inorder: 'میان‌ترتیب', postorder: 'پس‌ترتیب' };

// پیمایش‌ها: شماره‌ی کنار هر گره، ترتیب چاپ شدنش است
function traversalSteps(tree: STree, kind: TraversalOp): Step<BstState>[] {
  const steps: Step<BstState>[] = [];
  const out: number[] = [];
  const order: number[] = [];
  const calls: number[] = [];
  const L = (text: string) => lineOf(kind, text);
  const push = (line: number, message: string, hl: number[] = []) =>
    steps.push({ state: { root: tree, path: [...order], result: out.length ? `خروجی: ${out.join(' ')}` : '', calls: [...calls] }, highlight: hl.map(String), codeLine: line, message });
  const visit = (n: STree) => {
    if (n) calls.push(n.id);
    push(L('if node is None:'), n ? `${kind}(${n.label}) فراخوانی شد؛ آیا node برابر None است؟ خیر` : `${kind}(None): فرزندی نیست و node برابر None است.`, n ? [n.id] : []);
    if (!n) return push(L('return'), 'چیزی برای دیدن نیست؛ به گره‌ی بالاتر برمی‌گردیم.');
    const print = () => {
      out.push(n.label);
      order.push(n.id);
      push(L('print(node.label)'), `${n.label} چاپ شد.`, [n.id]);
    };
    const go = (child: STree, side: 'leftChild' | 'rightChild') => {
      push(L(`${kind}(node.${side})`), `به زیردرخت ${side === 'leftChild' ? 'چپ' : 'راست'}ِ ${n.label} می‌رویم${child ? '' : ' (خالی است)'}.`, [n.id]);
      visit(child);
    };
    if (kind === 'preorder') { print(); go(n.left, 'leftChild'); go(n.right, 'rightChild'); }
    else if (kind === 'inorder') { go(n.left, 'leftChild'); print(); go(n.right, 'rightChild'); }
    else { go(n.left, 'leftChild'); go(n.right, 'rightChild'); print(); }
    calls.pop();
  };
  visit(tree);
  push(0, `پیمایش ${traversalName[kind]} تمام شد.`);
  return steps;
}

export function bstSteps(tree: STree, op: Op, value: number): Step<BstState>[] {
  if (op === 'preorder' || op === 'inorder' || op === 'postorder') return traversalSteps(tree, op);
  let root = build(tree);
  let nextId = maxId(tree) + 1;
  let path: number[] = [];
  const steps: Step<BstState>[] = [];
  const push = (line: number, message: string, hl: number[] = [], result = '') =>
    steps.push({ state: { root: snap(root), path: [...path], result }, highlight: hl.map(String), codeLine: line, message });
  const L = (text: string, nth = 1) => lineOf(op, text, nth);
  const pathText = (n: RN): string => (n.parent ? `${pathText(n.parent)} ${n.label}` : String(n.label));

  if (op === 'insert' && contains(tree, value)) {
    push(0, `${value} در درخت هست و مقدار تکراری ذخیره نمی‌شود؛ درخت تغییری نکرد.`);
    return steps;
  }
  if ((op === 'min' || op === 'max') && root === null) {
    push(0, 'درخت خالی است و کمینه و بیشینه ندارد.');
    return steps;
  }

  // ---- search ----
  const search = (node: RN | null, label: number): RN | null => {
    if (node) path.push(node.id);
    push(L('if node is None or node.label == label:'), node
      ? `node برابر ${node.label} است؛ آیا ${node.label} == ${label}؟`
      : `node برابر None است (به زیر یک برگ رسیدیم).`, node ? [node.id] : []);
    if (node === null || node.label === label) {
      push(L('return node'), node ? `${label} پیدا شد. str(node) مسیر از ریشه را می‌دهد: ${pathText(node)}` : `${label} در درخت نیست؛ None برگردانده می‌شود.`,
        node ? [node.id] : [], node ? `مسیر از ریشه: ${pathText(node)}` : 'پیدا نشد (None)');
      return node;
    }
    push(L('elif node.label > label:'), `${node.label} > ${label} است؟ ${node.label > label ? 'بله؛ به زیردرخت چپ می‌رویم.' : 'خیر؛ به زیردرخت راست می‌رویم.'}`, [node.id]);
    return node.label > label ? search(node.left, label) : search(node.right, label);
  };

  // ---- findMin / findMax ----
  const extreme = (node: RN, left: boolean): RN => {
    path.push(node.id);
    const child = left ? node.left : node.right;
    push(L(left ? 'if node.leftChild is None:' : 'if node.rightChild is None:'), `node برابر ${node.label} است؛ آیا بچه‌ی ${left ? 'چپ' : 'راست'} ندارد؟ ${child ? 'خیر' : 'بله'}`, [node.id]);
    if (!child) {
      push(L('return node'), `${node.label} ${left ? 'کمینه' : 'بیشینه'}ی درخت است.`, [node.id], `${left ? 'کمینه' : 'بیشینه'}: ${node.label}`);
      return node;
    }
    push(L(left ? 'return findMin(node.leftChild)' : 'return findMax(node.rightChild)'), `به بچه‌ی ${left ? 'چپ' : 'راست'} می‌رویم.`, [node.id]);
    return extreme(child, left);
  };

  // ---- insert ----
  const insert = (node: RN, v: number) => {
    path.push(node.id);
    const less = v < node.label;
    push(L('if (value < node.label):'), `node برابر ${node.label} است؛ آیا ${v} < ${node.label}؟ ${less ? 'بله' : 'خیر'}`, [node.id]);
    const child = less ? node.left : node.right;
    push(L(less ? 'if (node.leftChild != None):' : 'if (node.rightChild != None):'), `آیا بچه‌ی ${less ? 'چپ' : 'راست'}ِ ${node.label} وجود دارد؟ ${child ? 'بله' : 'خیر'}`, [node.id]);
    if (child) {
      push(L(less ? 'insert(node.leftChild, value)' : 'insert(node.rightChild, value)'), `به بچه‌ی ${less ? 'چپ' : 'راست'} می‌رویم.`, [node.id]);
      insert(child, v);
      return;
    }
    const fresh: RN = { id: nextId++, label: v, parent: node, left: null, right: null };
    if (less) node.left = fresh; else node.right = fresh;
    path.push(fresh.id);
    push(L(less ? 'node.leftChild = Node(value, node)' : 'node.rightChild = Node(value, node)'), `گره‌ی جدید ${v} به عنوان بچه‌ی ${less ? 'چپ' : 'راست'}ِ ${node.label} ساخته شد.`, [fresh.id], `${v} درج شد`);
  };

  // ---- delete ----
  const replaceNodeInParent = (oldNode: RN, newNode: RN | null) => {
    push(L('if root == oldNode:'), `آیا oldNode (${oldNode.label}) همان ریشه است؟ ${root === oldNode ? 'بله' : 'خیر'}`, [oldNode.id]);
    if (root === oldNode) {
      root = newNode;
      push(L('root = newNode'), newNode ? `ریشه برابر ${newNode.label} شد.` : 'درخت خالی شد (root = None).', newNode ? [newNode.id] : []);
    }
    push(L('if oldNode.parent: #oldNode is not root'), `آیا ${oldNode.label} پدر دارد؟ ${oldNode.parent ? 'بله' : 'خیر (ریشه است)'}`, [oldNode.id]);
    if (oldNode.parent) {
      const isLeft = oldNode === oldNode.parent.left;
      push(L('if oldNode == oldNode.parent.leftChild:'), `آیا ${oldNode.label} بچه‌ی چپ پدرش (${oldNode.parent.label}) است؟ ${isLeft ? 'بله' : 'خیر'}`, [oldNode.id]);
      if (isLeft) oldNode.parent.left = newNode; else oldNode.parent.right = newNode;
      push(L(isLeft ? 'oldNode.parent.leftChild = newNode' : 'oldNode.parent.rightChild = newNode'),
        `بچه‌ی ${isLeft ? 'چپ' : 'راست'}ِ ${oldNode.parent.label} حالا ${newNode ? newNode.label : 'None'} است.`, [oldNode.parent.id]);
    }
    push(L('if newNode:'), `آیا newNode وجود دارد (None نیست)؟ ${newNode ? 'بله' : 'خیر'}`, newNode ? [newNode.id] : []);
    if (newNode) {
      newNode.parent = oldNode.parent;
      push(L('newNode.parent = oldNode.parent'), `پدر ${newNode.label} حالا ${oldNode.parent ? oldNode.parent.label : 'None'} است.`, [newNode.id]);
    }
  };

  const del = (node: RN | null, v: number, orig = v) => {
    if (node) path.push(node.id);
    push(L('if node is None:'), node ? `node برابر ${node.label} است؛ آیا None است؟ خیر` : 'node برابر None است.', node ? [node.id] : []);
    if (!node) {
      push(L('return'), `${orig} در درخت نبود؛ چیزی حذف نشد.`, [], 'پیدا نشد؛ حذفی انجام نشد');
      return;
    }
    push(L('if node.label < value:'), `آیا ${node.label} < ${v}؟ ${node.label < v ? 'بله؛ به راست می‌رویم.' : 'خیر'}`, [node.id]);
    if (node.label < v) {
      push(L('delete(node.rightChild, value)'), 'به بچه‌ی راست می‌رویم.', [node.id]);
      return del(node.right, v, orig);
    }
    push(L('elif node.label > value:'), `آیا ${node.label} > ${v}؟ ${node.label > v ? 'بله؛ به چپ می‌رویم.' : 'خیر'}`, [node.id]);
    if (node.label > v) {
      push(L('delete(node.leftChild, value)'), 'به بچه‌ی چپ می‌رویم.', [node.id]);
      return del(node.left, v, orig);
    }
    push(L('else: # node to be deleted is found'), `${v} پیدا شد.`, [node.id]);
    push(L('if node.leftChild and node.rightChild: #has 2 children'), `آیا ${node.label} دو بچه دارد؟ ${node.left && node.right ? 'بله' : 'خیر'}`, [node.id]);
    if (node.left && node.right) {
      path = [];
      let m = node.right;
      for (;;) {
        path.push(m.id);
        push(L('if node.leftChild is None:'), `findMin: node برابر ${m.label} است؛ آیا بچه‌ی چپ ندارد؟ ${m.left ? 'خیر' : 'بله'}`, [m.id]);
        if (!m.left) break;
        push(L('return findMin(node.leftChild)'), 'به بچه‌ی چپ می‌رویم.', [m.id]);
        m = m.left;
      }
      push(L('return node'), `کمینه‌ی زیردرخت راست ${m.label} است.`, [m.id]);
      push(L('newNode = findMin(node.rightChild)'), `newNode برابر ${m.label} شد.`, [m.id]);
      node.label = m.label;
      push(L('node.label = newNode.label'), `برچسب ${v} به ${m.label} تغییر کرد؛ حالا ${m.label} دوبار در درخت است.`, [node.id]);
      path = [];
      push(L('delete(newNode, newNode.label) #delete the new node'), `حالا گره‌ی اصلی ${m.label} را حذف می‌کنیم.`, [m.id]);
      del(m, m.label, orig);
      return;
    }
    if (node.left) {
      push(L('elif node.leftChild:'), 'فقط بچه‌ی چپ دارد؛ آن را جای گره می‌گذاریم.', [node.id]);
      push(L('replaceNodeInParent(node, node.leftChild)'), `${node.label} را با بچه‌ی چپش (${node.left.label}) عوض می‌کنیم.`, [node.id]);
      replaceNodeInParent(node, node.left);
    } else {
      push(L('else:', 2), node.right ? 'فقط بچه‌ی راست دارد؛ آن را جای گره می‌گذاریم.' : 'بچه ندارد؛ گره را حذف می‌کنیم.', [node.id]);
      push(L('replaceNodeInParent(node, node.rightChild)'), `${node.label} را با ${node.right ? `بچه‌ی راستش (${node.right.label})` : 'None'} عوض می‌کنیم.`, [node.id]);
      replaceNodeInParent(node, node.right);
    }
    push(0, `${orig} حذف شد.`, [], `${orig} حذف شد`);
  };

  if (op === 'search') {
    push(L('def search(node, label):'), `search(root, ${value}) را اجرا می‌کنیم${root ? '.' : '؛ درخت خالی است.'}`);
    search(root, value);
  } else if (op === 'min' || op === 'max') {
    push(L(op === 'min' ? 'def findMin(node):' : 'def findMax(node):'), `از ریشه شروع می‌کنیم و ${op === 'min' ? 'همیشه به چپ' : 'همیشه به راست'} می‌رویم.`);
    extreme(root!, op === 'min');
  } else if (op === 'insert') {
    if (root === null) {
      root = { id: nextId++, label: value, parent: null, left: null, right: null };
      path.push(root.id);
      push(2, `درخت خالی بود؛ اولین گره با Node(${value}, None) ساخته شد و ریشه شد.`, [root.id], `${value} به عنوان ریشه درج شد`);
    } else {
      push(L('def insert(node, value):'), `insert(root, ${value}) را اجرا می‌کنیم.`);
      insert(root, value);
    }
  } else {
    push(L('def delete(node, value):'), `delete(root, ${value}) را اجرا می‌کنیم${root ? '.' : '؛ درخت خالی است.'}`);
    del(root, value);
  }
  return steps;
}

export const finalTree = (tree: STree, op: Op, value: number): STree => bstSteps(tree, op, value).at(-1)!.state.root;

// ساخت درخت با درج پشت‌سرهم عددها
export function fromSequence(values: number[]): STree {
  return values.reduce<STree>((t, v) => finalTree(t, 'insert', v), null);
}

// ---- وضعیت ذخیره‌شده‌ی صفحه: درخت + آخرین درجی که آن را ساخته (اگر معلوم باشد) ----
export type Added = { before: STree; value: number };
export type BstEntry = { tree: STree; add: Added | null };

const isAdded = (v: unknown): boolean => {
  if (v === null) return true;
  const a = v as Record<string, unknown>;
  return typeof a === 'object' && Number.isInteger(a.value) && isTree(a.before);
};
export const isEntry = (v: unknown): boolean => {
  if (v === null || typeof v !== 'object') return false;
  const e = v as Record<string, unknown>;
  return 'tree' in e && isTree(e.tree) && isAdded(e.add ?? null);
};
// ذخیره‌های قدیمی فقط خود درخت بودند
export const toEntry = (v: unknown): BstEntry =>
  v !== null && typeof v === 'object' && 'tree' in (v as object) ? { tree: (v as BstEntry).tree, add: (v as BstEntry).add ?? null } : { tree: v as STree, add: null };

// آخرین گره در پیمایش سطحی همیشه یک برگ است؛ برداشتن و دوباره درج‌کردنش همان درخت را می‌سازد
export function lastLeaf(tree: STree): Added | null {
  if (!tree) return null;
  const queue: NonNullable<STree>[] = [tree];
  let last = tree;
  for (let i = 0; i < queue.length; i += 1) {
    last = queue[i]!;
    if (last.left) queue.push(last.left);
    if (last.right) queue.push(last.right);
  }
  return { before: finalTree(tree, 'delete', last.label), value: last.label };
}

// درجِ پیش‌فرضی که صفحه نشان می‌دهد
export const defaultAdd = (e: BstEntry): Added | null => e.add ?? lastLeaf(e.tree);
