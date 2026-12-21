export type MasterInput = { a: number; b: number; p: number; k: number }; // T(n) = a·T(n/b) + n^p · lg^k n
export type MasterResult =
  | { applies: true; caseNo: 1 | 2 | 3; logba: number; theta: (n: number) => number; text: string; regularity?: number }
  | { applies: false; logba: number; reason: string };

const EPS = 1e-9;
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (x: number) => (Math.abs(x - 1) < EPS ? '' : Math.abs(x - Math.round(x)) < EPS && x >= 0 && x < 10 ? SUP[Math.round(x)]! : `^${(+x.toFixed(3)).toString()}`);
/** متن n^p · lg^k n ؛ توان صفر نوشته نمی‌شود (مثلاً n⁰ lg n همان lg n است). */
export function term(p: number, k: number): string {
  const nPart = Math.abs(p) < EPS ? '' : `n${sup(p)}`;
  const e = Math.abs(k);
  const lgText = e === 0 ? '' : e === 1 ? 'lg n' : `lg^${e} n`;
  if (k < 0) return `${nPart || '1'}/${lgText}`;
  return [nPart, lgText].filter(Boolean).join(' ') || '1';
}
const lg = (n: number) => Math.log2(n);

export function solveMaster({ a, b, p, k }: MasterInput): MasterResult {
  const logba = Math.log(a) / Math.log(b);
  const base = (n: number) => n ** logba;
  if (p < logba - EPS) return { applies: true, caseNo: 1, logba, theta: base, text: `Θ(${term(logba, 0)})` };
  if (Math.abs(p - logba) <= EPS) {
    if (k < 0) return { applies: false, logba, reason: 'f(n) با n^(log_b a) هم‌مرتبه است ولی توان lg منفی است؛ قضیه‌ی اصلی در این حالت کاربرد ندارد.' };
    return { applies: true, caseNo: 2, logba, theta: (n) => base(n) * lg(n) ** (k + 1), text: `Θ(${term(logba, k + 1)})` };
  }
  // a·f(n/b) ≤ c·f(n): برای k ≥ 0 همان c = a/b^p کافی است؛ برای k < 0 نسبت از بالا به a/b^p میل می‌کند، پس c کمی بزرگ‌تر (برای n بزرگ)
  const ratio = a / b ** p;
  const regularity = k < 0 ? (1 + ratio) / 2 : ratio;
  return { applies: true, caseNo: 3, logba, regularity, theta: (n) => n ** p * (k === 0 ? 1 : lg(n) ** k), text: `Θ(${term(p, k)})` };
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

/** عدد ثابت را به صورت TeX می‌نویسد؛ مقدارهای کوچک (مثل ۱٫۸۸×۱۰⁻⁹) به صورت علمی تا صفر نشان داده نشوند. */
export function constTex(x: number): string {
  if (x >= 0.01) return x.toFixed(3);
  const [mantissa, exp] = x.toExponential(2).split('e') as [string, string];
  return `${mantissa}\\times 10^{${Number(exp)}}`;
}
