import { recorder } from './recorder';
import type { Step } from './types';
export type RB = { k: number; red: boolean; l?: RB; r?: RB };
export type RBState = { root?: RB };
export const MAX_RB = 15;

type N = { k: number; red: boolean; l?: N; r?: N; p?: N };
const out = (n?: N): RB | undefined => (n ? { k: n.k, red: n.red, l: out(n.l), r: out(n.r) } : undefined);

/** درج به‌ترتیب؛ پس از هر درج، رفع نقض قاعده‌ی «پدر قرمز» با تغییر رنگ و چرخش */
export function rbSteps(keys: number[]): Step<RBState>[] {
  let root: N | undefined;
  const { steps, push } = recorder<RBState>();
  const snap = (msg: string, ...hl: (N | undefined)[]) => push({ root: out(root) }, 0, msg, hl.filter(Boolean).map((n) => String(n!.k)));
  const rot = (x: N, left: boolean) => {
    const y = (left ? x.r : x.l)!;
    if (left) { x.r = y.l; if (y.l) y.l.p = x; y.l = x; } else { x.l = y.r; if (y.r) y.r.p = x; y.r = x; }
    y.p = x.p;
    if (!x.p) root = y; else if (x.p.l === x) x.p.l = y; else x.p.r = y;
    x.p = y;
  };
  for (const k of keys) {
    const z: N = { k, red: true };
    let y: N | undefined, x = root;
    while (x) { y = x; x = k < x.k ? x.l : x.r; }
    z.p = y;
    if (!y) root = z; else if (k < y.k) y.l = z; else y.r = z;
    snap(`${k} مثل درخت جستجوی دودویی درج و قرمز شد.`, z);
    let n = z;
    while (n.p?.red) {
      const p = n.p, g = p.p!, isL = g.l === p, u = isL ? g.r : g.l;
      if (u?.red) {
        p.red = false; u.red = false; g.red = true;
        snap(`پدر و عمو قرمزند: هر دو سیاه و ${g.k} قرمز شد.`, p, u, g);
        n = g;
      } else {
        if ((isL ? p.r : p.l) === n) { n = p; rot(n, isL); snap(`${n.k} خمیده است؛ چرخش ${isL ? 'چپ' : 'راست'} حول ${n.k}.`, n); }
        const q = n.p!, gg = q.p!;
        q.red = false; gg.red = true; rot(gg, !isL);
        snap(`${q.k} سیاه، ${gg.k} قرمز و چرخش ${isL ? 'راست' : 'چپ'} حول ${gg.k}.`, q, gg);
        break;
      }
    }
    if (root!.red) { root!.red = false; snap('ریشه همیشه سیاه است.', root); }
  }
  if (!steps.length) push({}, 0, 'درخت خالی است.');
  return steps;
}
