import { recorder } from './recorder';
import type { TreeOp } from './avl';

// بخش علاقه‌مندان (خارج از درس)
export type BNode = { id: number; keys: number[]; kids: BNode[] };
export type BState = { root: BNode; n: number };
export const MAX_BTREE = 20;

export const btreeCode = `insert(x): go down to a leaf
put x into the leaf (keep sorted)
while node has m keys:  // overflow
    middle key moves up to parent
    (no parent: new root)
delete inner x: swap with successor
remove x from the leaf
while too few keys:     // underflow
    if a sibling has spare: borrow
    else: merge with sibling
empty root: child becomes root`;

const ltr = (x: number | string) => `\u2066${x}\u2069`;
/** کمترین تعداد کلید هر گره غیر از ریشه در B-tree مرتبه‌ی m */
export const minKeys = (m: number) => Math.ceil(m / 2) - 1;

export function btreeSteps(m: number, ops: TreeOp[]) {
  let nextId = 0;
  const node = (keys: number[] = [], kids: BNode[] = []): BNode => ({ id: nextId++, keys, kids });
  const s: BState = { root: node(), n: 0 };
  const { steps, push } = recorder<BState>();
  const say = (line: number, msg: string, at?: BNode, keys: number[] = []) =>
    push(s, line, msg, [...(at ? [`n${at.id}`] : []), ...keys.map(String)]);

  /** مسیر از ریشه تا گرهی که k را دارد، یا تا برگ */
  const find = (k: number, line: number) => {
    const path: { x: BNode; i: number }[] = [];
    let x = s.root;
    for (;;) {
      let i = 0;
      while (i < x.keys.length && k > x.keys[i]!) i++;
      path.push({ x, i });
      if (x.keys[i] === k) return { path, found: true };
      if (!x.kids.length) return { path, found: false };
      say(line, `در این گره جای ${ltr(k)} مشخص شد؛ به فرزند ${(i + 1).toLocaleString('fa-IR')} از چپ می‌رویم.`, x);
      x = x.kids[i]!;
    }
  };

  const insert = (k: number) => {
    const { path, found } = find(k, 1);
    if (found) return say(1, `${ltr(k)} از قبل در درخت هست؛ کلید تکراری درج نمی‌شود.`, path.at(-1)!.x, [k]);
    if (s.n >= MAX_BTREE) return say(1, `درخت پر است (حداکثر ${MAX_BTREE.toLocaleString('fa-IR')} کلید).`);
    const leaf = path.at(-1)!;
    leaf.x.keys.splice(leaf.i, 0, k);
    s.n++;
    say(2, `${ltr(k)} در برگ درج شد.`, leaf.x, [k]);
    for (let d = path.length - 1; d >= 0 && path[d]!.x.keys.length >= m; d--) {
      const x = path[d]!.x;
      say(3, `گره ${m.toLocaleString('fa-IR')} کلید دارد و سرریز شده است.`, x, x.keys);
      const mid = Math.floor(x.keys.length / 2), up = x.keys[mid]!;
      const right = node(x.keys.splice(mid + 1), x.kids.length ? x.kids.splice(mid + 1) : []);
      x.keys.pop();
      const parent = path[d - 1];
      if (parent) {
        parent.x.keys.splice(parent.i, 0, up);
        parent.x.kids.splice(parent.i + 1, 0, right);
        say(4, `گره دو نیم شد و کلید میانی ${ltr(up)} به پدر رفت.`, parent.x, [up]);
      } else {
        s.root = node([up], [x, right]);
        say(5, `ریشه دو نیم شد؛ ${ltr(up)} ریشه‌ی جدید است و ارتفاع درخت یکی زیاد شد.`, s.root, [up]);
      }
    }
  };

  const remove = (k: number) => {
    const { path, found } = find(k, 6);
    if (!found) return say(6, `${ltr(k)} در درخت نیست.`, path.at(-1)!.x);
    let { x, i } = path.at(-1)!;
    if (x.kids.length) {
      const target = x, at = i;
      path.at(-1)!.i = i + 1;
      x = x.kids[i + 1]!;
      while (x.kids.length) { path.push({ x, i: 0 }); x = x.kids[0]!; }
      path.push({ x, i: 0 });
      const next = x.keys[0]!;
      say(6, `${ltr(k)} در گره داخلی است؛ جایش را با پسین آن (${ltr(next)}) عوض می‌کنیم.`, target, [k, next]);
      target.keys[at] = next;
      x.keys[0] = k;
      i = 0;
    }
    x.keys.splice(i, 1);
    s.n--;
    say(7, `${ltr(k)} از برگ حذف شد.`, x);
    for (let d = path.length - 1; d > 0 && path[d]!.x.keys.length < minKeys(m); d--) {
      const cur = path[d]!.x, { x: p, i: j } = path[d - 1]!;
      say(8, `این گره کمتر از ${minKeys(m).toLocaleString('fa-IR')} کلید دارد.`, cur);
      const left = p.kids[j - 1], right = p.kids[j + 1];
      if (left && left.keys.length > minKeys(m)) {
        cur.keys.unshift(p.keys[j - 1]!);
        p.keys[j - 1] = left.keys.pop()!;
        if (left.kids.length) cur.kids.unshift(left.kids.pop()!);
        say(9, 'از برادر چپ قرض گرفتیم: کلید پدر پایین آمد و آخرین کلید برادر بالا رفت.', cur, [p.keys[j - 1]!]);
      } else if (right && right.keys.length > minKeys(m)) {
        cur.keys.push(p.keys[j]!);
        p.keys[j] = right.keys.shift()!;
        if (right.kids.length) cur.kids.push(right.kids.shift()!);
        say(9, 'از برادر راست قرض گرفتیم: کلید پدر پایین آمد و اولین کلید برادر بالا رفت.', cur, [p.keys[j]!]);
      } else {
        const at = left ? j - 1 : j, a = p.kids[at]!, b = p.kids[at + 1]!;
        const down = p.keys.splice(at, 1)[0]!;
        a.keys.push(down, ...b.keys);
        a.kids.push(...b.kids);
        p.kids.splice(at + 1, 1);
        say(10, `برادرها کلید اضافه ندارند؛ دو گره با کلید ${ltr(down)} پدر ادغام شدند.`, a, [down]);
      }
    }
    if (!s.root.keys.length && s.root.kids.length) {
      s.root = s.root.kids[0]!;
      say(11, 'ریشه خالی شد؛ تنها فرزندش ریشه‌ی جدید است و ارتفاع درخت یکی کم شد.', s.root);
    }
  };

  say(0, 'درخت خالی است.');
  for (const { name, k } of ops) (name === 'insert' ? insert : remove)(k);
  return steps;
}
