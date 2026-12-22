import { recorder } from './recorder';

export type PowFrame = { n: number; value: string | null };
export type PowState = {
  x: number;
  n: number;
  frames: PowFrame[]; // از بالا (توان اصلی) تا پایین (توان صفر)
  active: number | null;
  muls: number; // تعداد ضرب‌های انجام‌شده در این روش
  phase: 'divide' | 'conquer' | 'done';
  result: string | null;
  output: string[];
};

export const frame = (i: number) => `f${i}`;
const base = (x: number) => (x < 0 ? `(${x})` : String(x));

/** x^n با فرمول اسلاید: 1 | (x^(n/2))² | x·(x^((n-1)/2))² */
export function powerSteps(x: number, n: number) {
  const X = BigInt(x);
  const s: PowState = { x, n, frames: [{ n, value: null }], active: 0, muls: 0, phase: 'divide', result: null, output: [] };
  const { steps, push } = recorder<PowState>();
  const b = base(x);
  push(s, 0, `می‌خواهیم ${b}^${n} را حساب کنیم.`, [frame(0)]);

  while (s.frames.at(-1)!.n > 0) {
    const i = s.frames.length - 1, cur = s.frames[i]!;
    const half = Math.floor(cur.n / 2);
    s.frames.push({ n: half, value: null });
    s.active = i + 1;
    const how = cur.n % 2 === 0 ? `n = ${cur.n} زوج است: ${b}^${cur.n} = (${b}^${half})²` : `n = ${cur.n} فرد است: ${b}^${cur.n} = ${b} · (${b}^${half})²`;
    push(s, 0, `${how}. پس اول ${b}^${half} را حساب می‌کنیم.`, [frame(i), frame(i + 1)]);
  }

  s.phase = 'conquer';
  const last = s.frames.length - 1;
  s.frames[last]!.value = '1';
  s.active = last;
  s.output.push(`${b}^0 = 1`);
  push(s, 0, `به n = 0 رسیدیم: ${b}^0 = 1. حالا از پایین به بالا جواب‌ها را می‌سازیم.`, [frame(last)]);

  for (let i = last - 1; i >= 0; i--) {
    const f = s.frames[i]!, c = BigInt(s.frames[i + 1]!.value!);
    const half = s.frames[i + 1]!.n;
    let v: bigint, msg: string;
    if (f.n % 2 === 0) {
      v = c * c; s.muls += 1;
      msg = `${b}^${f.n} = (${b}^${half})² = ${c}² = ${v}`;
    } else {
      v = X * c * c; s.muls += 2;
      msg = `${b}^${f.n} = ${b} · (${b}^${half})² = ${b} · ${c}² = ${v}`;
    }
    f.value = v.toString();
    s.active = i;
    s.output.push(`${b}^${f.n} = ${v}`);
    push(s, 0, msg, [frame(i), frame(i + 1)]);
  }
  s.phase = 'done';
  s.result = s.frames[0]!.value;
  s.active = null;
  push(s, 0, `${b}^${n} = ${s.result}. با ${s.muls} ضرب به جواب رسیدیم (روش اول ${n} بار ضرب می‌خواست).`, [frame(0)]);
  return steps;
}
