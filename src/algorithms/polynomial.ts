import { recorder } from './recorder';

/** یک فراخوانی روی پشته؛ ضریب‌ها از توان صفر به بالا */
export type Frame = { a: number[]; b: number[]; role: '' | 'z0' | 'z2' | 'zm'; z0?: number[]; z2?: number[]; zm?: number[]; c?: number[] };
export type PolyState = { frames: Frame[]; mults: number };

export const polyCode = `def multiply(A, B):            # len = 2^k
    n = len(A)
    if n == 1:
        return [A[0] * B[0]]
    h = n // 2
    z0 = multiply(A[:h], B[:h])            # low * low
    z2 = multiply(A[h:], B[h:])            # high * high
    s = [A[i] + A[h+i] for i in range(h)]
    t = [B[i] + B[h+i] for i in range(h)]
    zm = multiply(s, t)
    C = [0] * (2*n - 1)
    for i in range(len(z0)):
        C[i] += z0[i]
        C[i+h] += zm[i] - z0[i] - z2[i]
        C[i+n] += z2[i]
    return C`;

export const list = (v: number[]) => `\u2066[${v.join(', ')}]\u2069`;

export function polySteps(p: number[], q: number[]) {
  let n = 1;
  while (n < Math.max(p.length, q.length)) n *= 2;
  const pad = (v: number[]) => [...v, ...Array<number>(n - v.length).fill(0)];
  const s: PolyState = { frames: [], mults: 0 };
  const { steps, push } = recorder<PolyState>();
  const say = (line: number, msg: string) => push(s, line, msg, []);

  const solve = (a: number[], b: number[], role: Frame['role']): number[] => {
    const f: Frame = { a, b, role };
    s.frames.push(f);
    const m = a.length;
    if (m === 1) {
      f.c = [a[0]! * b[0]!];
      s.mults++;
      say(4, `پایه: \u2066${a[0]} × ${b[0]} = ${f.c[0]}\u2069`);
      s.frames.pop();
      return f.c;
    }
    const h = m / 2;
    say(1, `ضرب ${list(a)} در ${list(b)}: هر کدام به نیمه‌ی پایین و بالا تقسیم می‌شود.`);
    f.z0 = solve(a.slice(0, h), b.slice(0, h), 'z0');
    say(6, `\u2066z0 = ${list(f.z0)}\u2069 (حاصل نیمه‌های پایین)`);
    f.z2 = solve(a.slice(h), b.slice(h), 'z2');
    say(7, `\u2066z2 = ${list(f.z2)}\u2069 (حاصل نیمه‌های بالا)`);
    const sum = (v: number[]) => v.slice(0, h).map((x, i) => x + v[h + i]!);
    f.zm = solve(sum(a), sum(b), 'zm');
    say(10, `\u2066zm = ${list(f.zm)}\u2069 (حاصل مجموع نیمه‌ها)`);
    const c = Array<number>(2 * m - 1).fill(0);
    f.z0.forEach((v, i) => { c[i]! += v; c[i + h]! += f.zm![i]! - v - f.z2![i]!; c[i + m]! += f.z2![i]!; });
    f.c = c;
    say(14, `ترکیب: جمله‌ی میانی \u2066zm − z0 − z2\u2069 است. حاصل ${list(c)}`);
    s.frames.pop();
    return c;
  };

  const c = solve(pad(p), pad(q), '');
  s.frames = [{ a: pad(p), b: pad(q), role: '', c }];
  say(16, `تمام شد، با ${s.mults.toLocaleString('fa-IR')} ضرب اسکالر به‌جای ${(n * n).toLocaleString('fa-IR')} تا.`);
  return steps;
}
