import { recorder } from './recorder';
import type { Step } from './types';
export type RB = { k: number; red: boolean; l?: RB; r?: RB };
export type RBState = { root?: RB };
export type RBOp = { name: 'insert' | 'delete'; k: number };
export const MAX_RB = 15;

export const rbCode = `INSERT(T, n)
  y = T.NIL
  temp = T.root
  while temp != T.NIL
    y = temp
    if n.data < temp.data
      temp = temp.left
    else
      temp = temp.right
  n.parent = y
  if y == T.NIL
    T.root = n
  else if n.data < y.data
    y.left = n
  else
    y.right = n
  n.left = T.NIL
  n.right = T.NIL
  n.color = RED
  INSERT_FIXUP(T, n)

INSERT_FIXUP(T, z)
  while z.parent.color == red
    if z.parent == z.parent.parent.left //z.parent is left child
      y = z.parent.parent.right //uncle of z
      if y.color == red //case 1
        z.parent.color = black
        y.color = black
        z.parent.parent.color = red
        z = z.parent.parent
      else //case 2 or 3
        if z == z.parent.right //case 2
          z = z.parent
          LEFT_ROTATE(T, z)
        //case 3
        z.parent.color = black
        z.parent.parent.color = red
        RIGHT_ROTATE(T, z.parent.parent)
    else // z.parent is right child
      code will be symmetric
  T.root.color = black

RB-DELETE(T, z)
  y = z
  y_orignal_color = y.color
  if z.left == T.NIL //no children or only right
    x = z.right
    RB-TRANSPLANT(T, z, z.right)
  else if z.right == T.NIL // only left child
    x = z.left
    RB-TRANSPLANT(T, z, z.left)
  else // two children
    y = MINIMUM(z.right)
    y_orignal_color = y.color
    x = y.right
    if y.parent == z // y is a direct child of z
      x.parent = y
    else // y is an indirect child of z
      RB-TRANSPLANT(T, y, y.right)
      y.right = z.right
      y.right.parent = y
    RB-TRANSPLANT(T, z, y)
    y.left = z.left
    y.left.parent = y
    y.color = z.color
  if y_orignal_color == black
    RB-DELETE-FIXUP(T, x)

RB-DELETE-FIXUP(T, x)
  while x!= T.root and x.color == black
    if x == x.parent.left
      w = x.parent.right
      if w.color == red //case 1
        w.color = black
        x.parent.color = red
        LEFT-ROTATE(T, x.parent)
        w = x.parent.right
      if w.left.color == black and w.right.color == black //case 2
        w.color = red
        x = x.parent
      else //case 3 or 4
        if w.right.color == black //case 3
          w.left.color = black
          w.color = red
          RIGHT-ROTATE(T, w)
          w = x.parent.right
        //case 4
        w.color = x.parent.color
        x.parent.color = black
        w.right.color = black
        LEFT-ROTATE(T, x.parent)
        x = T.root
    else
      code will be symmetric
  x.color = black`;
const rbLines = rbCode.split('\n');
const sect = (h: string) => rbLines.findIndex((l) => l === h);
const line = (text: string, section: string) => rbLines.findIndex((l, i) => i > sect(section) && l.includes(text)) + 1;
type N = { k: number; red: boolean; l: N; r: N; p: N; nil?: true };
type Side = 'l' | 'r';

/** درج و حذف مطابق RB-INSERT / RB-DELETE درس؛ NIL یک گره‌ی نگهبان سیاه است. */
export function rbRun(ops: RBOp[], from = 0): Step<RBState>[] {
  let rec = from === 0;
  const NIL = { k: 0, red: false, nil: true } as N;
  NIL.l = NIL.r = NIL.p = NIL;
  let root = NIL;
  const { steps, push } = recorder<RBState>();
  const out = (n: N): RB | undefined => (n.nil ? undefined : { k: n.k, red: n.red, l: out(n.l), r: out(n.r) });
  const snap = (msg: string, ln: number, ...hl: N[]) => rec && push({ root: out(root) }, ln, msg, hl.filter((n) => !n.nil).map((n) => String(n.k)));
  const other = (s: Side): Side => (s === 'l' ? 'r' : 'l');

  // چرخش چپ (left=true) یا راست حول x
  const rotate = (x: N, left: boolean) => {
    const a: Side = left ? 'r' : 'l', b = other(a), y = x[a];
    x[a] = y[b];
    if (y[b] !== NIL) y[b].p = x;
    y.p = x.p;
    if (x.p === NIL) root = y; else if (x === x.p.l) x.p.l = y; else x.p.r = y;
    y[b] = x; x.p = y;
  };
  const transplant = (u: N, v: N) => {
    if (u.p === NIL) root = v; else if (u === u.p.l) u.p.l = v; else u.p.r = v;
    v.p = u.p;
  };
  const find = (k: number) => { let n = root; while (n !== NIL && n.k !== k) n = k < n.k ? n.l : n.r; return n; };

  const insert = (k: number) => {
    if (find(k) !== NIL) return snap(`${k} از قبل در درخت هست.`, 0, find(k));
    const z: N = { k, red: true, l: NIL, r: NIL, p: NIL };
    let y = NIL, t = root;
    while (t !== NIL) { y = t; t = k < t.k ? t.l : t.r; }
    z.p = y;
    if (y === NIL) root = z; else if (k < y.k) y.l = z; else y.r = z;
    snap(`${k} مثل درخت جستجوی دودویی درج و قرمز شد.`, line('n.color = RED', 'INSERT(T, n)'), z);
    let n = z;
    while (n.p.red) {
      const p = n.p, g = p.p, s: Side = g.l === p ? 'l' : 'r', u = g[other(s)];
      if (u.red) {
        p.red = false; u.red = false; g.red = true; n = g;
        snap(`حالت ۱: پدر و عمو قرمزند؛ هر دو سیاه و ${g.k} قرمز شد.`, line('//case 1', 'INSERT_FIXUP(T, z)'), p, u, g);
      } else {
        if (n === p[other(s)]) { n = p; rotate(n, s === 'l'); snap(`حالت ۲: چرخش ${s === 'l' ? 'چپ' : 'راست'} حول ${n.k}.`, line('LEFT_ROTATE(T, z)', 'INSERT_FIXUP(T, z)'), n); }
        const q = n.p, gg = q.p;
        q.red = false; gg.red = true; rotate(gg, s !== 'l');
        snap(`حالت ۳: ${q.k} سیاه، ${gg.k} قرمز و چرخش ${s === 'l' ? 'راست' : 'چپ'} حول ${gg.k}.`, line('RIGHT_ROTATE(T, z.parent.parent)', 'INSERT_FIXUP(T, z)'), q, gg);
      }
    }
    if (root.red) { root.red = false; snap('ریشه همیشه سیاه است.', line('T.root.color = black', 'INSERT_FIXUP(T, z)'), root); }
  };

  const fixup = (start: N) => {
    let x = start;
    while (x !== root && !x.red) {
      const s: Side = x === x.p.l ? 'l' : 'r', o = other(s);
      let w = x.p[o];
      if (w.red) {
        w.red = false; x.p.red = true; rotate(x.p, s === 'l'); w = x.p[o];
        snap('حالت ۱: برادر قرمز است؛ رنگ‌ها عوض و پدر چرخانده شد.', line('//case 1', 'RB-DELETE-FIXUP(T, x)'), w, x.p);
      }
      if (!w.l.red && !w.r.red) {
        w.red = true; x = x.p;
        snap('حالت ۲: برادر سیاه با دو فرزند سیاه؛ برادر قرمز شد و مشکل به پدر رفت.', line('x = x.parent', 'RB-DELETE-FIXUP(T, x)'), w, x);
      } else {
        if (!w[o].red) {
          w[s].red = false; w.red = true; rotate(w, s !== 'l'); w = x.p[o];
          snap('حالت ۳: برادر را چرخاندیم تا به حالت ۴ برسیم.', line('RIGHT-ROTATE(T, w)', 'RB-DELETE-FIXUP(T, x)'), w);
        }
        w.red = x.p.red; x.p.red = false; w[o].red = false; rotate(x.p, s === 'l'); x = root;
        snap('حالت ۴: رنگ‌ها اصلاح و پدر چرخانده شد؛ پایان.', line('x = T.root', 'RB-DELETE-FIXUP(T, x)'), w, x);
      }
    }
    x.red = false;
  };

  const del = (k: number) => {
    const z = find(k);
    if (z === NIL) return snap(`${k} در درخت نیست.`, 0);
    let y = z, yRed = y.red, x: N;
    if (z.l === NIL) { x = z.r; transplant(z, z.r); }
    else if (z.r === NIL) { x = z.l; transplant(z, z.l); }
    else {
      y = z.r; while (y.l !== NIL) y = y.l;
      yRed = y.red; x = y.r;
      if (y.p === z) x.p = y; else { transplant(y, y.r); y.r = z.r; y.r.p = y; }
      transplant(z, y); y.l = z.l; y.l.p = y; y.red = z.red;
    }
    snap(`${k} مثل درخت جستجوی دودویی حذف شد${yRed ? '؛ گره‌ی برداشته‌شده قرمز بود پس قاعده‌ای نقض نشد' : '؛ گره‌ی برداشته‌شده سیاه بود و باید اصلاح کنیم'}.`, line('if y_orignal_color == black', 'RB-DELETE(T, z)'), y, x);
    if (!yRed) { fixup(x); snap('اصلاح پس از حذف تمام شد.', line('x.color = black', 'RB-DELETE-FIXUP(T, x)'), root); }
  };

  ops.forEach(({ name, k }, i) => { rec = i >= from; (name === 'insert' ? insert : del)(k); });
  if (!steps.length) push({}, 0, 'درخت خالی است.');
  return steps;
}

export const rbTree = (ops: RBOp[]) => rbRun(ops).at(-1)!.state.root;
export const rbSteps = (keys: number[]) => rbRun(keys.map((k) => ({ name: 'insert' as const, k })));
