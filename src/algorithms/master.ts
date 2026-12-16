export type MasterInput = { a: number; b: number; p: number; k: number }; // T(n) = a·T(n/b) + n^p · lg^k n
export type MasterResult =
  | { applies: true; caseNo: 1 | 2 | 3; logba: number; theta: (n: number) => number; text: string; regularity?: number }
  | { applies: false; logba: number; reason: string };

const EPS = 1e-9;
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (x: number) => (Math.abs(x - 1) < EPS ? '' : Math.abs(x - Math.round(x)) < EPS && x >= 0 && x < 10 ? SUP[Math.round(x)]! : `^${(+x.toFixed(3)).toString()}`);
const lgPart = (k: number) => (k === 0 ? '' : k === 1 ? ' lg n' : ` lg^${k} n`);
const lg = (n: number) => Math.log2(n);

export function solveMaster({ a, b, p, k }: MasterInput): MasterResult {
  const logba = Math.log(a) / Math.log(b);
  const base = (n: number) => n ** logba;
  if (p < logba - EPS) return { applies: true, caseNo: 1, logba, theta: base, text: `Θ(n${sup(logba)})` };
  if (Math.abs(p - logba) <= EPS) {
    if (k < 0) return { applies: false, logba, reason: 'f(n) با n^(log_b a) هم‌مرتبه است ولی توان lg منفی است؛ قضیه‌ی اصلی در این حالت کاربرد ندارد.' };
    return { applies: true, caseNo: 2, logba, theta: (n) => base(n) * lg(n) ** (k + 1), text: `Θ(n${sup(logba)} lg${k + 1 === 1 ? '' : '^' + (k + 1)} n)` };
  }
  const regularity = a / b ** p; // a·f(n/b) ≤ c·f(n) با c = a / b^p
  return { applies: true, caseNo: 3, logba, regularity, theta: (n) => n ** p * (k === 0 ? 1 : lg(n) ** k), text: `Θ(n${sup(p)}${lgPart(k)})` };
}

/** مقدار دقیق T(b^m) با T(1)=1 برای مقایسه با Θ. */
export function evalRecurrence({ a, b, p, k }: MasterInput, m: number): number {
  let t = 1;
  for (let i = 1; i <= m; i += 1) {
    const n = b ** i;
    t = a * t + n ** p * (k === 0 ? 1 : lg(n) ** k);
  }
  return t;
}
