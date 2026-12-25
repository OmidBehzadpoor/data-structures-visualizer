import { recorder } from './recorder';

// بخش علاقه‌مندان (خارج از درس)
export type AvlNode = { k: number; l: AvlNode | null; r: AvlNode | null };
export type AvlState = { root: AvlNode | null; n: number };
export type TreeOp = { name: 'insert' | 'delete' | 'search' | 'range'; k: number; to?: number };
export const MAX_AVL = 15;

export const avlCode = `insert / delete as in a BST
for t on the path, bottom-up:
    bf = h(t.left) - h(t.right)
    if bf > 1:
        if bf(t.left) < 0:   // LR
            rotateLeft(t.left)
        rotateRight(t)
    if bf < -1:
        if bf(t.right) > 0:  // RL
            rotateRight(t.right)
        rotateLeft(t)`;

export const height = (t: AvlNode | null): number => (t ? 1 + Math.max(height(t.l), height(t.r)) : 0);
export const balance = (t: AvlNode) => height(t.l) - height(t.r);
const ltr = (x: number | string) => `\u2066${x}\u2069`;

/** چرخش: فرزند سمت from بالا می‌آید */
const rotate = (t: AvlNode, from: 'l' | 'r'): AvlNode => {
  const to = from === 'l' ? 'r' : 'l', c = t[from]!;
  t[from] = c[to];
  c[to] = t;
  return c;
};

export function avlSteps(ops: TreeOp[]) {
  const s: AvlState = { root: null, n: 0 };
  const { steps, push } = recorder<AvlState>();
  const say = (line: number, m: string, hi: number[] = []) => push(s, line, m, hi.map(String));
  const attach = (path: AvlNode[], i: number, sub: AvlNode | null) => {
    const p = path[i - 1];
    if (!p) s.root = sub; else if (p.l === path[i]) p.l = sub; else p.r = sub;
  };
  const fix = (path: AvlNode[]) => {
    for (let i = path.length - 1; i >= 0; i--) {
      let t = path[i]!;
      const b = balance(t);
      if (Math.abs(b) < 2) { say(3, `ضریب توازن گره ${ltr(t.k)} برابر ${ltr(b)} است؛ متوازن است.`, [t.k]); continue; }
      const side = b > 1 ? 'l' : 'r', other = b > 1 ? 'r' : 'l';
      const child = t[side]!;
      const double = height(child[other]) > height(child[side]);
      const name = side === 'l' ? (double ? 'LR' : 'LL') : (double ? 'RL' : 'RR');
      say(side === 'l' ? 4 : 8, `گره ${ltr(t.k)} نامتوازن است (ضریب توازن ${ltr(b)})؛ حالت ${ltr(name)}.`, [t.k, child.k]);
      if (double) {
        t[side] = rotate(child, other);
        say(side === 'l' ? 6 : 10, `اول یک چرخش روی فرزند ${ltr(child.k)}.`, [t[side]!.k, child.k]);
      }
      const top = rotate(t, side);
      attach(path, i, top);
      path[i] = top;
      say(side === 'l' ? 7 : 11, `چرخش روی ${ltr(t.k)}: گره ${ltr(top.k)} بالا آمد.`, [top.k, t.k]);
      t = top;
    }
  };

  say(0, 'درخت خالی است.');
  for (const { name, k } of ops) {
    const path: AvlNode[] = [];
    let t = s.root;
    while (t && t.k !== k) {
      say(1, `${ltr(k)} را با ${ltr(t.k)} مقایسه می‌کنیم.`, [t.k]);
      path.push(t);
      t = k < t.k ? t.l : t.r;
    }
    if (name === 'insert') {
      if (t) { say(1, `${ltr(k)} از قبل در درخت هست؛ کلید تکراری درج نمی‌شود.`, [k]); continue; }
      if (s.n >= MAX_AVL) { say(1, `درخت پر است (حداکثر ${MAX_AVL.toLocaleString('fa-IR')} گره).`); continue; }
      const node: AvlNode = { k, l: null, r: null }, p = path.at(-1);
      if (!p) s.root = node; else if (k < p.k) p.l = node; else p.r = node;
      s.n++;
      say(1, `${ltr(k)} به‌عنوان برگ درج شد. حالا از پایین به بالا توازن را بررسی می‌کنیم.`, [k]);
    } else {
      if (!t) { say(1, `${ltr(k)} در درخت نیست.`); continue; }
      if (t.l && t.r) {
        const target = t;
        path.push(t);
        t = t.r;
        while (t.l) { path.push(t); t = t.l; }
        say(1, `${ltr(k)} دو فرزند دارد؛ پسین آن (${ltr(t.k)}) جایش را می‌گیرد.`, [k, t.k]);
        target.k = t.k;
      }
      path.push(t);
      attach(path, path.length - 1, t.l ?? t.r);
      path.pop();
      s.n--;
      say(1, `${ltr(k)} حذف شد. حالا از پایین به بالا توازن را بررسی می‌کنیم.`);
    }
    fix(path);
  }
  return steps;
}
