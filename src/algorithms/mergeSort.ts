import { recorder } from './recorder';

export type MergeNode = { id: string; depth: number; lo: number; hi: number; vals: number[]; done: boolean };
export type MergeInfo = { node: string; left: number[]; right: number[]; i: number; j: number; k: number };
export type MergeState = {
  nodes: MergeNode[];
  active: string | null; // تابعی که الان در حال اجراست
  merge: MergeInfo | null;
  compares: number;
  placed: number; // تعداد عنصرهای نوشته‌شده در نتیجه‌ها (برای صدا)
  lastPlaced: number | null;
  max: number;
  finished: boolean;
  output: string[];
};

export const cell = (id: string, idx: number) => `${id}:${idx}`;
const fmt = (a: number[]) => `[${a.join(', ')}]`;

// شماره‌ی خط‌ها مطابق mergeSortCode (محتوا/mergeSort.ts)
/** leftBigger: در آرایه‌ی فرد، نیمه‌ی چپ بزرگ‌تر شود (مثل شکل درس)؛ پیش‌فرض مثل کد درس است */
export function mergeSortSteps(input: number[], leftBigger = false) {
  const n = input.length;
  const s: MergeState = {
    nodes: [{ id: 'r', depth: 0, lo: 0, hi: n, vals: [...input], done: false }],
    active: null, merge: null, compares: 0, placed: 0, lastPlaced: null,
    max: Math.max(1, ...input.map(Math.abs)), finished: false, output: [],
  };
  const { steps, push } = recorder<MergeState>();
  const node = (id: string) => s.nodes.find((x) => x.id === id)!;
  const all = (id: string) => node(id).vals.map((_, i) => cell(id, i));

  push(s, 36, `merge_sort(arr) را روی ${fmt(input)} صدا می‌زنیم.`);

  function sort(id: string) {
    const nd = node(id);
    s.active = id; s.merge = null; s.lastPlaced = null;
    if (nd.vals.length <= 1) {
      nd.done = true;
      push(s, 2, `${fmt(nd.vals)}: len(arr) > 1 نیست، تک‌عنصری است و همین‌طور مرتب است.`, all(id));
      return;
    }
    push(s, 2, `${fmt(nd.vals)}: len(arr) = ${nd.vals.length} > 1 است، پس تقسیمش می‌کنیم.`, all(id));
    const mid = leftBigger ? Math.ceil(nd.vals.length / 2) : Math.floor(nd.vals.length / 2);
    const left = nd.vals.slice(0, mid), right = nd.vals.slice(mid);
    s.nodes.push(
      { id: id + '0', depth: nd.depth + 1, lo: nd.lo, hi: nd.lo + mid, vals: [...left], done: false },
      { id: id + '1', depth: nd.depth + 1, lo: nd.lo + mid, hi: nd.hi, vals: [...right], done: false },
    );
    push(s, 4, `mid = ${leftBigger ? '(len(arr) + 1)' : 'len(arr)'} // 2 = ${mid}، پس left_half = ${fmt(left)} و right_half = ${fmt(right)}.`, [...all(id + '0'), ...all(id + '1')]);
    push(s, 9, 'merge_sort(left_half): نیمه‌ی چپ را مرتب می‌کنیم.', all(id + '0'));
    sort(id + '0');
    s.active = id; s.merge = null; s.lastPlaced = null;
    push(s, 10, 'merge_sort(right_half): حالا نیمه‌ی راست را مرتب می‌کنیم.', all(id + '1'));
    sort(id + '1');

    const L = [...node(id + '0').vals], R = [...node(id + '1').vals];
    s.active = id; s.lastPlaced = null;
    s.merge = { node: id, left: L, right: R, i: 0, j: 0, k: 0 };
    push(s, 12, `هر دو نیمه مرتب شدند: ${fmt(L)} و ${fmt(R)}. i = j = k = 0 و ادغام شروع می‌شود.`);
    const m = s.merge;
    const total = L.length + R.length;
    const write = (v: number, line: number, msg: string) => {
      const at = m.k;
      nd.vals[at] = v;
      m.k++; s.placed++; s.lastPlaced = v;
      if (m.k === total) nd.done = true;
      push(s, line, msg + (nd.done && m.i + m.j === total ? ` ادغام تمام شد: ${fmt(nd.vals)}.` : ''), [cell(id, at)]);
    };
    while (m.i < L.length && m.j < R.length) {
      s.compares++; s.lastPlaced = null;
      const a = L[m.i]!, b = R[m.j]!;
      push(s, 16, `left_half[${m.i}] = ${a} < right_half[${m.j}] = ${b} ؟ ${a < b ? 'بله' : 'نه'}`, [cell(id + '0', m.i), cell(id + '1', m.j)]);
      if (a < b) { m.i++; write(a, 17, `${a} کوچک‌تر است: arr[${m.k}] = ${a}، سپس i و k یکی زیاد می‌شوند.`); }
      else { m.j++; write(b, 20, `${b} کوچک‌تر یا مساوی است: arr[${m.k}] = ${b}، سپس j و k یکی زیاد می‌شوند.`); }
    }
    s.lastPlaced = null;
    const rest = L.length - m.i + (R.length - m.j);
    if (rest === 0) push(s, 15, 'هر دو نیمه تمام شد، پس ادغام تمام شد.', []);
    else push(s, 15, `${m.i >= L.length ? 'نیمه‌ی چپ' : 'نیمه‌ی راست'} تمام شد؛ باقی‌مانده‌ی نیمه‌ی دیگر را پشت نتیجه می‌نویسیم.`, []);
    while (m.i < L.length) { const v = L[m.i]!; m.i++; write(v, 25, `arr[${m.k}] = ${v} از باقی‌مانده‌ی نیمه‌ی چپ.`); }
    while (m.j < R.length) { const v = R[m.j]!; m.j++; write(v, 30, `arr[${m.k}] = ${v} از باقی‌مانده‌ی نیمه‌ی راست.`); }
  }

  sort('r');
  s.active = null; s.merge = null; s.finished = true; s.lastPlaced = null;
  const out = node('r').vals;
  s.output.push(`لیست مرتب شده: ${fmt(out)}`);
  push(s, 37, `print: لیست مرتب‌شده ${fmt(out)} است.`, []);
  return steps;
}
