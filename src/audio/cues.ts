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

type MergeSnd = { nodes: { done: boolean }[]; placed: number; lastPlaced: number | null; max: number; finished: boolean };
/** تقسیم: push؛ تمام‌شدن یک بخش (تک‌عنصری یا ادغام کامل): sorted؛ نوشتن در نتیجه: تیک با زیر و بمی مقدار؛ پایان: success */
export const mergeCue: CueFn<MergeSnd> = (cur, prev) => {
  if (cur.state.finished) return { sfx: 'success' };
  if (!prev) return null;
  const done = (x: MergeSnd) => x.nodes.filter((n) => n.done).length;
  if (cur.state.nodes.length > prev.state.nodes.length) return { sfx: 'push' };
  if (done(cur.state) > done(prev.state)) return { sfx: 'sorted' };
  if (cur.state.lastPlaced !== null && cur.state.placed > prev.state.placed) return tick(Math.min(1, Math.abs(cur.state.lastPlaced) / cur.state.max));
  if (cur.highlight.length) return tick(0.5);
  return null;
};

type PowSnd = { frames: { value: string | null }[]; phase: string };
/** تقسیم: push؛ ساخته‌شدن هر جواب در ترکیب: pop؛ پایان: success */
export const powCue: CueFn<PowSnd> = (cur, prev) => {
  if (cur.state.phase === 'done') return { sfx: 'success' };
  if (!prev) return null;
  if (cur.state.frames.length > prev.state.frames.length) return { sfx: 'push' };
  const known = (x: PowSnd) => x.frames.filter((f) => f.value !== null).length;
  if (known(cur.state) > known(prev.state)) return { sfx: 'pop' };
  return null;
};

type StrSnd = { M: unknown[]; C: unknown[]; verified: boolean | null };
/** ساخته‌شدن هر M: tick؛ ساخته‌شدن هر C: sorted؛ پایان: success */
export const strassenCue: CueFn<StrSnd> = (cur, prev) => {
  if (cur.state.verified !== null) return { sfx: cur.state.verified ? 'success' : 'error' };
  if (!prev) return null;
  const known = (a: unknown[]) => a.filter((x) => x !== null).length;
  if (known(cur.state.C) > known(prev.state.C)) return { sfx: 'sorted' };
  if (known(cur.state.M) > known(prev.state.M)) return tick(0.3 + 0.1 * known(cur.state.M));
  return null;
};

type RadixSnd = { phase: string; taken: number; out: number[]; digits: number; pass: number };
/** پخش در صف: تیک با زیر و بمی رقم؛ جمع‌آوری: pop؛ پایان هر دور: sorted؛ پایان کار: success */
export const radixCue: CueFn<RadixSnd> = (cur, prev) => {
  const s = cur.state, p = prev?.state;
  if (s.phase === 'done' && p?.phase !== 'done') return { sfx: 'success' };
  if (!p) return null;
  if (s.phase === 'distribute' && s.taken > p.taken) return tick(0.15 + 0.08 * (Number(/q(\d)/.exec(cur.highlight.join())?.[1] ?? 0)));
  if (s.phase === 'collect' && s.out.length > p.out.length) return { sfx: 'pop' };
  if (s.phase === 'ready' && p.phase === 'collect') return { sfx: 'sorted' };
  return null;
};

type QuickSnd = { a: number[]; placed: number[]; swaps: number; status: string };
/** جابه‌جایی: swap؛ قرارگرفتن محور: sorted؛ مقایسه: تیک؛ پایان: success */
export const quickCue: CueFn<QuickSnd> = (cur, prev) => {
  if (cur.state.status === 'ok') return { sfx: 'success' };
  if (!prev) return null;
  if (cur.state.placed.length > prev.state.placed.length) return { sfx: 'sorted' };
  if (cur.state.swaps > prev.state.swaps) return { sfx: 'swap' };
  if (cur.highlight.length) return tick(0.5);
  return null;
};

type TileSnd = { count: number; status: string };
/** گذاشتن هر کاشی: pop؛ تقسیم بازه: تیک؛ پایان: success */
export const tilingCue: CueFn<TileSnd> = (cur, prev) => {
  if (cur.state.status === 'ok') return { sfx: 'success' };
  if (!prev) return null;
  if (cur.state.count > prev.state.count && cur.highlight.length > 1) return { sfx: 'pop' };
  return tick(0.4);
};

/** آسمان‌خراش‌ها: نقطه‌ی تازه با زیر و بمیِ ارتفاعش، دو نیم کردن، تک‌ساختمان، شروع ادغام و اضافه شدن باقی‌مانده هر کدام صدای خودشان را دارند */
export const skylineCue: CueFn<{ buildings: [number, number, number][]; a: unknown[]; b: unknown[]; out: [number, number][]; x: number | null }> = (cur, prev) => {
  const { a, out, x, buildings } = cur.state;
  if (x !== null) {
    if (out.length > (prev?.state.out.length ?? 0)) return tick((out.at(-1)?.[1] ?? 0) / Math.max(1, ...buildings.map((h) => h[1])));
    return { sfx: 'back' }; // ارتفاع عوض نشد
  }
  if (a.length) return { sfx: out.length ? 'sorted' : 'swap' };
  return { sfx: out.length ? 'push' : 'select' };
};

/** تورنمنت: کپی کردن برنامه‌ی نیمه‌ی دوم، پر شدن هر روز (بالاتر رفتن نت با پر شدن جدول) و دو نیم کردن */
export const tournamentCue: CueFn<{ t: (number | null)[][]; fresh: string[] }> = (cur, prev) => {
  const { t, fresh } = cur.state;
  if (!fresh.length) return { sfx: 'select' };
  if (!prev?.state.fresh.length && fresh.every((c) => Number(c.split(',')[1]) < t.length / 2 - 1)) return { sfx: 'push' };
  const cells = t.flat();
  return tick(cells.filter((v) => v !== null).length / Math.max(1, cells.length));
};

/** ضرب چندجمله‌ای: باز شدن فراخوانی تازه، ضرب پایه، آماده شدن z0 و z2 و zm و ترکیب آن‌ها */
export const polyCue: CueFn<{ frames: unknown[]; mults: number }> = (cur, prev) => {
  if (cur.state.mults > (prev?.state.mults ?? 0)) return tick(Math.min(1, cur.state.mults / 9));
  const d = cur.state.frames.length - (prev?.state.frames.length ?? 0);
  if (d > 0) return { sfx: 'push' };
  if (d < 0) return { sfx: 'pop' };
  return { sfx: cur.codeLine >= 14 ? 'sorted' : 'match' };
};
