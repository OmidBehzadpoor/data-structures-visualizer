import { recorder } from './recorder';
import type { Step } from './types';
export type RB = { k: number; red: boolean; l?: RB; r?: RB };
export type RBState = { root?: RB };
export type RBOp = { name: 'insert' | 'delete'; k: number };
export const MAX_RB = 15;

type N = { k: number; red: boolean; l: N; r: N; p: N; nil?: true };
type Side = 'l' | 'r';

/** درج و حذف مطابق RB-INSERT / RB-DELETE درس؛ NIL یک گره‌ی نگهبان سیاه است. */
export function rbRun(ops: RBOp[]): Step<RBState>[] {
  const NIL = { k: 0, red: false, nil: true } as N;
  NIL.l = NIL.r = NIL.p = NIL;
  let root = NIL;
  const { steps, push } = recorder<RBState>();
  const out = (n: N): RB | undefined => (n.nil ? undefined : { k: n.k, red: n.red, l: out(n.l), r: out(n.r) });
  const snap = (msg: string, ...hl: N[]) => push({ root: out(root) }, 0, msg, hl.filter((n) => !n.nil).map((n) => String(n.k)));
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
    if (find(k) !== NIL) return snap(`${k} از قبل در درخت هست.`, find(k));
    const z: N = { k, red: true, l: NIL, r: NIL, p: NIL };
    let y = NIL, t = root;
    while (t !== NIL) { y = t; t = k < t.k ? t.l : t.r; }
    z.p = y;
    if (y === NIL) root = z; else if (k < y.k) y.l = z; else y.r = z;
    snap(`${k} مثل درخت جستجوی دودویی درج و قرمز شد.`, z);
    let n = z;
    while (n.p.red) {
      const p = n.p, g = p.p, s: Side = g.l === p ? 'l' : 'r', u = g[other(s)];
      if (u.red) {
        p.red = false; u.red = false; g.red = true; n = g;
        snap(`حالت ۱: پدر و عمو قرمزند؛ هر دو سیاه و ${g.k} قرمز شد.`, p, u, g);
      } else {
        if (n === p[other(s)]) { n = p; rotate(n, s === 'l'); snap(`حالت ۲: چرخش ${s === 'l' ? 'چپ' : 'راست'} حول ${n.k}.`, n); }
        const q = n.p, gg = q.p;
        q.red = false; gg.red = true; rotate(gg, s !== 'l');
        snap(`حالت ۳: ${q.k} سیاه، ${gg.k} قرمز و چرخش ${s === 'l' ? 'راست' : 'چپ'} حول ${gg.k}.`, q, gg);
      }
    }
    if (root.red) { root.red = false; snap('ریشه همیشه سیاه است.', root); }
  };

  const fixup = (start: N) => {
    let x = start;
    while (x !== root && !x.red) {
      const s: Side = x === x.p.l ? 'l' : 'r', o = other(s);
      let w = x.p[o];
      if (w.red) {
        w.red = false; x.p.red = true; rotate(x.p, s === 'l'); w = x.p[o];
        snap('حالت ۱: برادر قرمز است؛ رنگ‌ها عوض و پدر چرخانده شد.', w, x.p);
      }
      if (!w.l.red && !w.r.red) {
        w.red = true; x = x.p;
        snap('حالت ۲: برادر سیاه با دو فرزند سیاه؛ برادر قرمز شد و مشکل به پدر رفت.', w, x);
      } else {
        if (!w[o].red) {
          w[s].red = false; w.red = true; rotate(w, s !== 'l'); w = x.p[o];
          snap('حالت ۳: برادر را چرخاندیم تا به حالت ۴ برسیم.', w);
        }
        w.red = x.p.red; x.p.red = false; w[o].red = false; rotate(x.p, s === 'l'); x = root;
        snap('حالت ۴: رنگ‌ها اصلاح و پدر چرخانده شد؛ پایان.', w, x);
      }
    }
    x.red = false;
  };

  const del = (k: number) => {
    const z = find(k);
    if (z === NIL) return snap(`${k} در درخت نیست.`);
    let y = z, yRed = y.red, x: N;
    if (z.l === NIL) { x = z.r; transplant(z, z.r); }
    else if (z.r === NIL) { x = z.l; transplant(z, z.l); }
    else {
      y = z.r; while (y.l !== NIL) y = y.l;
      yRed = y.red; x = y.r;
      if (y.p === z) x.p = y; else { transplant(y, y.r); y.r = z.r; y.r.p = y; }
      transplant(z, y); y.l = z.l; y.l.p = y; y.red = z.red;
    }
    snap(`${k} مثل درخت جستجوی دودویی حذف شد${yRed ? '؛ گره‌ی برداشته‌شده قرمز بود پس قاعده‌ای نقض نشد' : '؛ گره‌ی برداشته‌شده سیاه بود و باید اصلاح کنیم'}.`, y, x);
    if (!yRed) { fixup(x); snap('اصلاح پس از حذف تمام شد.', root); }
  };

  for (const { name, k } of ops) (name === 'insert' ? insert : del)(k);
  if (!steps.length) push({}, 0, 'درخت خالی است.');
  return steps;
}

export const rbSteps = (keys: number[]) => rbRun(keys.map((k) => ({ name: 'insert' as const, k })));
