import { recorder } from './recorder';

export type Mat = number[][];
export type StrassenState = {
  n: number;
  A: Mat;
  B: Mat;
  M: (Mat | null)[]; // M1..M7
  C: (Mat | null)[]; // C11, C12, C21, C22
  result: Mat | null;
  verified: boolean | null; // مقایسه با ضرب معمولی
  blockMuls: number; // تعداد ضرب‌های بلوکی انجام‌شده
  output: string[];
};

const size = (m: Mat) => m.length;
export const add = (a: Mat, b: Mat): Mat => a.map((r, i) => r.map((v, j) => v + b[i]![j]!));
export const sub = (a: Mat, b: Mat): Mat => a.map((r, i) => r.map((v, j) => v - b[i]![j]!));
/** ضرب معمولی (طبق تعریف، سه حلقه‌ی تو در تو) */
export const mul = (a: Mat, b: Mat): Mat =>
  a.map((_, i) => b[0]!.map((_, j) => a[i]!.reduce((sum, _, k) => sum + a[i]![k]! * b[k]![j]!, 0)));
/** بلوک (r, c) از ماتریس که به ۲×۲ بلوک تقسیم شده است */
export const block = (m: Mat, r: 0 | 1, c: 0 | 1): Mat => {
  const s = size(m) / 2;
  return m.slice(r * s, r * s + s).map((row) => row.slice(c * s, c * s + s));
};
const join = (c11: Mat, c12: Mat, c21: Mat, c22: Mat): Mat => [...c11.map((r, i) => [...r, ...c12[i]!]), ...c21.map((r, i) => [...r, ...c22[i]!])];
export const eq = (a: Mat, b: Mat) => a.every((r, i) => r.every((v, j) => v === b[i]![j]));

const fmt = (m: Mat) => (m.length === 1 ? String(m[0]![0]) : `[${m.map((r) => `[${r.join(', ')}]`).join(', ')}]`);

export const isPow2 = (n: number) => n >= 2 && (n & (n - 1)) === 0;

/** یک مرحله‌ی استراسن روی n×n (n توان ۲): بلوک‌ها عدد (n=2) یا ماتریس (n≥4) هستند */
export function strassenSteps(A: Mat, B: Mat) {
  const n = size(A);
  const s: StrassenState = { n, A, B, M: Array(7).fill(null), C: Array(4).fill(null), result: null, verified: null, blockMuls: 0, output: [] };
  const { steps, push } = recorder<StrassenState>();
  const a = { A11: block(A, 0, 0), A12: block(A, 0, 1), A21: block(A, 1, 0), A22: block(A, 1, 1) };
  const b = { B11: block(B, 0, 0), B12: block(B, 0, 1), B21: block(B, 1, 0), B22: block(B, 1, 1) };
  const blocks = ['A11', 'A12', 'A21', 'A22', 'B11', 'B12', 'B21', 'B22'];

  push(s, 0, n === 2 ? 'A و B را به چهار بلوک تقسیم می‌کنیم. چون n = 2 است، هر بلوک یک عدد است.' : `A و B را به چهار بلوک تقسیم می‌کنیم؛ هر بلوک یک ماتریس ${n / 2}×${n / 2} است.`, blocks);
  push(s, 0, 'روش معمولی برای هر یک از چهار بلوک C دو ضرب بلوکی لازم دارد (مثلاً C11 = A11·B11 + A12·B21)، یعنی در کل ۸ ضرب. استراسن همین کار را با ۷ ضرب انجام می‌دهد.', []);

  const defs: { name: string; text: string; use: string[]; calc: () => Mat }[] = [
    { name: 'M1', text: '(A11 + A22)(B11 + B22)', use: ['A11', 'A22', 'B11', 'B22'], calc: () => mul(add(a.A11, a.A22), add(b.B11, b.B22)) },
    { name: 'M2', text: '(A21 + A22)B11', use: ['A21', 'A22', 'B11'], calc: () => mul(add(a.A21, a.A22), b.B11) },
    { name: 'M3', text: 'A11(B12 − B22)', use: ['A11', 'B12', 'B22'], calc: () => mul(a.A11, sub(b.B12, b.B22)) },
    { name: 'M4', text: 'A22(B21 − B11)', use: ['A22', 'B21', 'B11'], calc: () => mul(a.A22, sub(b.B21, b.B11)) },
    { name: 'M5', text: '(A11 + A12)B22', use: ['A11', 'A12', 'B22'], calc: () => mul(add(a.A11, a.A12), b.B22) },
    { name: 'M6', text: '(A21 − A11)(B11 + B12)', use: ['A21', 'A11', 'B11', 'B12'], calc: () => mul(sub(a.A21, a.A11), add(b.B11, b.B12)) },
    { name: 'M7', text: '(A12 − A22)(B21 + B22)', use: ['A12', 'A22', 'B21', 'B22'], calc: () => mul(sub(a.A12, a.A22), add(b.B21, b.B22)) },
  ];
  defs.forEach((d, i) => {
    s.M[i] = d.calc();
    s.blockMuls++;
    s.output.push(`${d.name} = ${fmt(s.M[i]!)}`);
    push(s, 0, `${d.name} = ${d.text} = ${fmt(s.M[i]!)}`, [...d.use, d.name]);
  });

  const M = s.M as Mat[];
  const cdefs: { name: string; text: string; use: string[]; calc: () => Mat }[] = [
    { name: 'C11', text: 'M1 + M4 − M5 + M7', use: ['M1', 'M4', 'M5', 'M7'], calc: () => add(sub(add(M[0]!, M[3]!), M[4]!), M[6]!) },
    { name: 'C12', text: 'M3 + M5', use: ['M3', 'M5'], calc: () => add(M[2]!, M[4]!) },
    { name: 'C21', text: 'M2 + M4', use: ['M2', 'M4'], calc: () => add(M[1]!, M[3]!) },
    { name: 'C22', text: 'M1 − M2 + M3 + M6', use: ['M1', 'M2', 'M3', 'M6'], calc: () => add(add(sub(M[0]!, M[1]!), M[2]!), M[5]!) },
  ];
  cdefs.forEach((d, i) => {
    s.C[i] = d.calc();
    s.output.push(`${d.name} = ${fmt(s.C[i]!)}`);
    push(s, 0, `${d.name} = ${d.text} = ${fmt(s.C[i]!)}`, [...d.use, d.name]);
  });

  const C = s.C as Mat[];
  s.result = join(C[0]!, C[1]!, C[2]!, C[3]!);
  s.verified = eq(s.result, mul(A, B));
  s.output.push(`C = ${fmt(s.result)}`);
  push(s, 0, `بلوک‌ها را کنار هم می‌گذاریم و C به دست می‌آید. با ضرب معمولی هم همین جواب را می‌گیریم ${s.verified ? '✓' : '✗'} و فقط ${s.blockMuls} ضرب بلوکی به‌جای ۸ لازم شد.`, ['C11', 'C12', 'C21', 'C22']);
  return steps;
}
