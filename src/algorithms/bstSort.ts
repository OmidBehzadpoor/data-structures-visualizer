import type { STree } from './bst';
import { recorder } from './recorder';

export type BstSortState = { root: STree; input: number[]; next: number; path: number[]; out: number[]; comparisons: number; num: number; status: '' | 'ok' };

const code = (walk: string, note: string, first: string, second: string) => `TREE-SORT(A)
  T ← empty BST                 // مرحله‌ی اول: درج
  for each x in A
      TREE-INSERT(T, x)         // کوچک‌تر به چپ، وگرنه به راست
  ${walk}(T.root)               // مرحله‌ی دوم: ${note}

${walk}(v)
  if v ≠ NIL
      ${walk}(v.${first})
      print v.key
      ${walk}(v.${second})`;
export const bstSortCodeFor = (desc: boolean) => (desc
  ? code('REVERSE-INORDER', 'پیمایش راست، ریشه، چپ', 'right', 'left')
  : code('INORDER', 'پیمایش میانوندی', 'left', 'right'));

export function bstSortSteps(input: number[], desc = false) {
  const s: BstSortState = { root: null, input, next: 0, path: [], out: [], comparisons: 0, num: 0, status: '' };
  const { steps, push } = recorder<BstSortState>();
  const say = (line: number, msg: string, id?: number) => push(s, line, msg, id === undefined ? [] : [String(id)]);
  say(2, 'یک درخت جستجوی دودویی خالی می‌سازیم.');
  input.forEach((x, i) => {
    s.next = i + 1; s.path = [];
    const node = { id: i, label: x, left: null, right: null };
    let cur = s.root;
    while (cur) {
      s.comparisons++; s.path.push(cur.id);
      const side = x < cur.label ? 'left' : 'right';
      say(4, `${x} با ${cur.label} مقایسه می‌شود: ${x < cur.label ? 'کوچک‌تر است، به چپ' : x === cur.label ? 'برابر است، به راست' : 'بزرگ‌تر است، به راست'}.`, cur.id);
      if (!cur[side]) { cur[side] = node; break; }
      cur = cur[side];
    }
    s.root ??= node;
    s.path.push(i); s.num = i + 1;
    say(4, `${x} درج شد.`, i);
  });
  s.path = [];
  say(5, `مرحله‌ی دوم: درخت را ${desc ? 'به ترتیب راست، ریشه، چپ' : 'میانوندی (چپ، ریشه، راست)'} پیمایش می‌کنیم.`);
  const walk = (v: STree) => {
    if (!v) return;
    walk(desc ? v.right : v.left);
    s.out.push(v.label);
    say(10, `${v.label} به خروجی رفت.`, v.id);
    walk(desc ? v.left : v.right);
  };
  walk(s.root);
  s.status = 'ok';
  say(5, `خروجی ${desc ? 'نزولی' : 'صعودی'} است. در مرحله‌ی درج ${s.comparisons} مقایسه انجام شد.`);
  return steps;
}
