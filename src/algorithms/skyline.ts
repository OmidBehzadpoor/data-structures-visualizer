import { recorder } from './recorder';

export type Building = [left: number, height: number, right: number];
/** نقطه‌ی کلیدی: از x به بعد ارتفاع h است */
export type Point = [x: number, h: number];
export type SkylineState = { buildings: Building[]; lo: number; hi: number; a: Point[]; b: Point[]; out: Point[]; x: number | null; done: boolean };

export const skylineCode = `def skyline(B):
    if len(B) == 1:
        l, h, r = B[0]
        return [(l, h), (r, 0)]
    mid = len(B) // 2
    return merge(skyline(B[:mid]), skyline(B[mid:]))

def merge(A, B):
    i = j = h1 = h2 = 0
    out = []
    while i < len(A) and j < len(B):
        x = min(A[i][0], B[j][0])
        if A[i][0] == x: h1 = A[i][1]; i += 1
        if j < len(B) and B[j][0] == x: h2 = B[j][1]; j += 1
        h = max(h1, h2)
        if not out or out[-1][1] != h:
            out.append((x, h))
    return out + A[i:] + B[j:]`;

const fa = (n: number) => n.toLocaleString('fa-IR');
export const show = (p: Point[]) => `\u2066[${p.map(([x, h]) => `(${x},${h})`).join(' ')}]\u2069`;

export function skylineSteps(buildings: Building[]) {
  const s: SkylineState = { buildings, lo: 0, hi: buildings.length, a: [], b: [], out: [], x: null, done: false };
  const { steps, push } = recorder<SkylineState>();
  const say = (line: number, m: string) => push(s, line, m, []);
  const set = (lo: number, hi: number, a: Point[] = [], b: Point[] = [], out: Point[] = [], x: number | null = null) =>
    Object.assign(s, { lo, hi, a, b, out, x });

  const solve = (lo: number, hi: number): Point[] => {
    if (hi - lo === 1) {
      const [l, h, r] = buildings[lo]!;
      const out: Point[] = [[l, h], [r, 0]];
      set(lo, hi, [], [], out);
      say(4, `یک ساختمان (شماره‌ی ${fa(lo + 1)}): خط آسمان آن ${show(out)} است.`);
      return out;
    }
    const mid = lo + Math.floor((hi - lo) / 2);
    set(lo, hi);
    say(5, `ساختمان‌های ${fa(lo + 1)} تا ${fa(hi)} را دو نیم می‌کنیم.`);
    const a = solve(lo, mid), b = solve(mid, hi), out: Point[] = [];
    let i = 0, j = 0, h1 = 0, h2 = 0;
    set(lo, hi, a, b, out);
    say(9, `ادغام دو خط آسمان: چپ ${show(a)} و راست ${show(b)}.`);
    while (i < a.length && j < b.length) {
      const x = Math.min(a[i]![0], b[j]![0]);
      if (a[i]![0] === x) h1 = a[i++]![1];
      if (j < b.length && b[j]![0] === x) h2 = b[j++]![1];
      const h = Math.max(h1, h2);
      const add = out.at(-1)?.[1] !== h;
      if (add) out.push([x, h]);
      set(lo, hi, a, b, out, x);
      say(add ? 17 : 16, `\u2066x=${x}\u2069: ارتفاع چپ ${fa(h1)} و راست ${fa(h2)}؛ بیشینه ${fa(h)}. ${add ? 'ارتفاع عوض شد، نقطه اضافه می‌شود.' : 'ارتفاع عوض نشد، نقطه‌ای اضافه نمی‌شود.'}`);
    }
    out.push(...a.slice(i), ...b.slice(j));
    set(lo, hi, a, b, out);
    say(18, `یکی تمام شد؛ بقیه‌ی دیگری اضافه می‌شود: ${show(out)}`);
    return out;
  };

  say(1, `${fa(buildings.length)} ساختمان داریم.`);
  const all = solve(0, buildings.length);
  set(0, buildings.length, [], [], all);
  s.done = true;
  say(6, `خط آسمان نهایی: ${show(all)}`);
  return steps;
}
