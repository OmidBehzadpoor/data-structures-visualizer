import type { TreeOp } from './avl';
import { recorder } from './recorder';

export type PNode = { id: number; keys: number[]; kids: PNode[] };
export type PState = { root: PNode; n: number; found: number[] };

export const bplusCode = `def search(k):
    node = root
    while not node.leaf:
        node = node.kids[bisect_right(node.keys, k)]
    return k in node.keys

def insert(k):
    leaf = find_leaf(k); insort(leaf.keys, k)
    while len(node.keys) > m - 1:          # سرریز
        right = split(node)
        if node.leaf: up = right.keys[0]   # کپی به بالا
        else:         up = node.keys.pop() # انتقال به بالا

def delete(k):
    leaf = find_leaf(k); leaf.keys.remove(k)
    while underflow(node):
        if sibling_can_lend: borrow()
        else: merge()

def range_query(a, b):
    leaf = find_leaf(a)
    while leaf:
        for k in leaf.keys:
            if a <= k <= b: yield k
            if k > b: return
        leaf = leaf.next`;

export const maxKeys = (m: number) => m - 1;
export const minOf = (m: number, leaf: boolean) => Math.ceil((leaf ? m - 1 : m) / 2) - (leaf ? 0 : 1);

export function bplusSteps(m: number, ops: TreeOp[]) {
  let nextId = 0;
  const node = (keys: number[] = [], kids: PNode[] = []): PNode => ({ id: nextId++, keys, kids });
  const s: PState = { root: node(), n: 0, found: [] };
  const { steps, push } = recorder<PState>();
  const say = (line: number, msg: string, nodes: PNode[] = [], keys: number[] = []) => push(s, line, msg, [...nodes.map((x) => `n${x.id}`), ...keys.map(String)]);
  const leaves = (x: PNode): PNode[] => (x.kids.length ? x.kids.flatMap(leaves) : [x]);
  const descend = (k: number) => {
    const path = [s.root], at: number[] = [];
    let x = s.root;
    while (x.kids.length) {
      let i = 0;
      while (i < x.keys.length && k >= x.keys[i]!) i++;
      say(4, `در گره راهنما [${x.keys.join(', ')}] برای ${k} سراغ فرزند ${i + 1} می‌رویم.`, [x]);
      x = x.kids[i]!; path.push(x); at.push(i);
    }
    return { path, at, leaf: x };
  };
  say(0, 'درخت خالی است.');
  for (const { name, k, to } of ops) {
    s.found = [];
    const { path, at, leaf } = descend(k);
    const has = leaf.keys.includes(k);
    if (name === 'search') {
      if (has) s.found = [k];
      say(5, has ? `${k} در برگ پیدا شد.` : `${k} در این برگ نیست، پس در درخت وجود ندارد.`, [leaf], has ? [k] : []);
    } else if (name === 'range') {
      const b = to ?? k, all = leaves(s.root);
      for (const l of all.slice(all.findIndex((q) => q.id === leaf.id))) {
        s.found.push(...l.keys.filter((v) => v >= k && v <= b));
        say(27, `برگ [${l.keys.join(', ')}] خوانده شد. جواب تا اینجا: [${s.found.join(', ')}]`, [l], s.found);
        if (l.keys.some((v) => v > b)) break;
      }
      say(26, `پیمایش بازه‌ی ${k} تا ${b} تمام شد: ${s.found.length} کلید.`, [], s.found);
    } else if (name === 'insert') {
      if (has) { say(8, `${k} از قبل در درخت هست.`, [leaf], [k]); continue; }
      leaf.keys.push(k); leaf.keys.sort((a, b) => a - b); s.n++;
      say(8, `${k} در برگ خودش، با حفظ ترتیب، قرار گرفت.`, [leaf], [k]);
      for (let d = path.length - 1; d >= 0 && path[d]!.keys.length > m - 1; d--) {
        const x = path[d]!, isLeaf = !x.kids.length, cut = isLeaf ? Math.ceil(x.keys.length / 2) : Math.floor(x.keys.length / 2);
        say(9, `سرریز: این گره ${x.keys.length} کلید دارد و سقف ${m - 1} است.`, [x]);
        const right = node(x.keys.splice(cut), isLeaf ? [] : x.kids.splice(cut + 1));
        const up = isLeaf ? right.keys[0]! : right.keys.shift()!;
        let parent = path[d - 1];
        if (!parent) s.root = parent = node([up], [x, right]);
        else { const i = at[d - 1]!; parent.keys.splice(i, 0, up); parent.kids.splice(i + 1, 0, right); }
        say(isLeaf ? 11 : 12, isLeaf ? `برگ دو نیم شد و ${up} به پدر «کپی» شد؛ خود کلید در برگ راست می‌ماند.` : `گره راهنما دو نیم شد و کلید وسط، ${up}، به پدر «منتقل» شد.`, [x, right, parent], [up]);
      }
    } else {
      if (!has) { say(16, `${k} در درخت نیست.`, [leaf]); continue; }
      leaf.keys.splice(leaf.keys.indexOf(k), 1); s.n--;
      say(16, `${k} از برگ حذف شد.`, [leaf]);
      for (let d = path.length - 1; d > 0; d--) {
        const x = path[d]!, isLeaf = !x.kids.length;
        if (x.keys.length >= minOf(m, isLeaf)) break;
        const p = path[d - 1]!, i = at[d - 1]!, L = p.kids[i - 1], R = p.kids[i + 1];
        say(17, `کم‌ریزی: این گره کمتر از ${minOf(m, isLeaf)} کلید دارد.`, [x]);
        const lender = L && L.keys.length > minOf(m, isLeaf) ? L : R && R.keys.length > minOf(m, isLeaf) ? R : null;
        if (lender) {
          const left = lender === L, sep = left ? i - 1 : i;
          if (isLeaf) {
            if (left) x.keys.unshift(lender.keys.pop()!); else x.keys.push(lender.keys.shift()!);
            p.keys[sep] = (left ? x : lender).keys[0]!;
          } else if (left) { x.keys.unshift(p.keys[sep]!); p.keys[sep] = lender.keys.pop()!; x.kids.unshift(lender.kids.pop()!); }
          else { x.keys.push(p.keys[sep]!); p.keys[sep] = lender.keys.shift()!; x.kids.push(lender.kids.shift()!); }
          say(18, `یک کلید از خواهر ${left ? 'چپ' : 'راست'} قرض گرفته شد و کلید راهنمای پدر به‌روز شد.`, [x, lender, p]);
          break;
        }
        const j = L ? i - 1 : i, a = p.kids[j]!, b = p.kids[j + 1]!, sep = p.keys.splice(j, 1)[0]!;
        a.keys.push(...(isLeaf ? [] : [sep]), ...b.keys); a.kids.push(...b.kids); p.kids.splice(j + 1, 1);
        say(19, 'خواهرها کلید اضافه ندارند، پس دو گره ادغام شدند و یک کلید راهنما از پدر کم شد.', [a, p]);
      }
      if (!s.root.keys.length && s.root.kids.length) { s.root = s.root.kids[0]!; say(19, 'ریشه خالی شد؛ تنها فرزندش ریشه‌ی تازه است و ارتفاع یکی کم شد.', [s.root]); }
    }
  }
  return steps;
}
