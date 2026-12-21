import type { Step } from '../algorithms/types';
import type { Sfx } from './sfx';

export type Cue = { sfx: Sfx; pitch?: number } | null;
export type CueFn<S> = (cur: Step<S>, prev: Step<S> | undefined) => Cue;

const tick = (pitch = 0.5): Cue => ({ sfx: 'tick', pitch });

type Bars = { items: { id: string; value: number }[] };
/** زیر و بمی بر اساس بزرگی مقدار عنصر رنگی نسبت به بزرگ‌ترین مقدار آرایه */
function barPitch(s: Bars, highlight: string[]): number {
  const max = Math.max(1, ...s.items.map((i) => Math.abs(i.value)));
  const v = s.items.filter((i) => highlight.includes(i.id)).map((i) => Math.abs(i.value));
  return v.length ? Math.max(...v) / max : 0.5;
}

export const sortCue: CueFn<Bars & { sorted: number; moving: boolean }> = (cur, prev) => {
  if (cur.state.moving) return { sfx: 'swap' };
  if (prev && cur.state.sorted > prev.state.sorted) return { sfx: 'sorted' };
  if (cur.highlight.length) return tick(barPitch(cur.state, cur.highlight));
  return null;
};

export const bubbleCue: CueFn<Bars & { action: string }> = (cur) => {
  switch (cur.state.action) {
    case 'swap': return { sfx: 'swap' };
    case 'compare': return tick(barPitch(cur.state, cur.highlight));
    case 'passEnd': return { sfx: 'sorted' };
    default: return null;
  }
};

export const heapCue: CueFn<{ a: number[]; size: number }> = (cur, prev) => {
  if (prev) {
    if (cur.state.size < prev.state.size) return { sfx: 'pop' };
    if (cur.state.size > prev.state.size) return { sfx: 'push' };
    if (cur.state.a.some((v, i) => v !== prev.state.a[i])) return { sfx: 'swap' };
  }
  return cur.highlight.length ? tick(0.5) : null;
};

export const searchCue: CueFn<{ current?: string; marked: string[]; found: boolean }> = (cur, prev) => {
  if (cur.state.found && !prev?.state.found) return { sfx: 'success' };
  if (cur.state.current && cur.state.current !== prev?.state.current) return tick(Math.min(1, 0.2 + cur.state.marked.length * 0.1));
  return null;
};

type T = { left: T | null; right: T | null } | null;
const count = (t: T): number => (t ? 1 + count(t.left) + count(t.right) : 0);
export const bstCue: CueFn<{ root: T; path: number[]; result: string }> = (cur, prev) => {
  if (prev) {
    const a = count(cur.state.root), b = count(prev.state.root);
    if (a > b) return { sfx: 'push' };
    if (a < b) return { sfx: 'pop' };
    if (cur.state.result !== prev.state.result) return tick(Math.min(1, 0.3 + cur.state.result.length * 0.02));
    if (cur.state.path.length !== prev.state.path.length || cur.highlight.join() !== prev.highlight.join()) return tick(Math.min(1, 0.3 + cur.state.path.length * 0.1));
  }
  return null;
};

export const hashCue: CueFn<{ slots: string[][] }> = (cur, prev) => {
  const keys = (s: string[][]) => s.flat().filter((v) => v !== 'D').length;
  const dels = (s: string[][]) => s.flat().filter((v) => v === 'D').length;
  if (prev) {
    if (keys(cur.state.slots) > keys(prev.state.slots)) return { sfx: 'push' };
    if (keys(cur.state.slots) < keys(prev.state.slots) || dels(cur.state.slots) > dels(prev.state.slots)) return { sfx: 'pop' };
  }
  return cur.highlight.length && cur.highlight.join() !== prev?.highlight.join() ? tick(0.5) : null;
};

type R = { k: number; red: boolean; l?: R; r?: R };
const flat = (t?: R): string => (t ? `(${flat(t.l)}${t.k}${t.red ? 'r' : 'b'}${flat(t.r)})` : '');
const nodes = (t?: R): number => (t ? 1 + nodes(t.l) + nodes(t.r) : 0);
const shape = (t?: R): string => (t ? `(${shape(t.l)}${t.k}${shape(t.r)})` : '');
export const rbCue: CueFn<{ root?: R }> = (cur, prev) => {
  if (prev) {
    const a = nodes(cur.state.root), b = nodes(prev.state.root);
    if (a > b) return { sfx: 'push' };
    if (a < b) return { sfx: 'pop' };
    if (shape(cur.state.root) !== shape(prev.state.root)) return { sfx: 'swap' }; // بازچرخش
    if (flat(cur.state.root) !== flat(prev.state.root)) return { sfx: 'select' }; // تغییر رنگ
  }
  return cur.highlight.length && cur.highlight.join() !== prev?.highlight.join() ? tick(0.5) : null;
};

/** پشته، صف، لیست پیوندی و تطبیق پرانتزها: ساختار با فیلدهای failed، num، n، stack و status شناخته می‌شود. */
type Struct = { failed?: boolean; num?: number; n?: number; stack?: unknown[]; pairs?: unknown[]; status?: string };
export const structCue: CueFn<Struct> = (cur, prev) => {
  const s = cur.state, p = prev?.state;
  if (s.failed && !p?.failed) return { sfx: 'error' };
  if (s.status && s.status !== p?.status) {
    if (s.status === 'ok') return { sfx: 'success' };
    if (s.status === 'error') return { sfx: 'error' };
  }
  if (p) {
    if (s.pairs && p.pairs && s.pairs.length > p.pairs.length) return { sfx: 'match' };
    const size = (x: Struct) => x.num ?? x.n ?? x.stack?.length;
    const a = size(s), b = size(p);
    if (a !== undefined && b !== undefined) {
      if (a > b) return { sfx: 'push' };
      if (a < b) return { sfx: 'pop' };
    }
  }
  return cur.highlight.length && cur.highlight.join() !== prev?.highlight.join() ? tick(0.5) : null;
};
