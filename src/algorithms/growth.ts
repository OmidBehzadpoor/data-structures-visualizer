export const fns = {
  one: { label: '1', f: () => 1, color: '#ff6b81' },
  log: { label: 'log n', f: (n: number) => Math.log2(n), color: '#a78bfa' },
  n: { label: 'n', f: (n: number) => n, color: '#6f86ff' },
  nlog: { label: 'n log n', f: (n: number) => n * Math.log2(n), color: '#ffc247' },
  n2: { label: 'n²', f: (n: number) => n * n, color: '#35d6a4' },
  exp: { label: '2ⁿ', f: (n: number) => 2 ** n, color: '#38bdf8' },
  fact: { label: 'n!', f: (n: number) => { let r = 1; for (let i = 2; i <= n; i += 1) r *= i; return r; }, color: '#f472b6' },
} as const;
export type FnKey = keyof typeof fns;

export type Mode = 'O' | 'Omega' | 'Theta';
export type Pair = { label: string; f: (n: number) => number; g: (n: number) => number; mode: Mode; c: number; c2: number; n0: number };

/** مثال‌های درس؛ مقدار c و n0 پیشنهادی همان مقدارهای درس‌اند. */
export const pairs: Pair[] = [
  { label: 'n²+10n در برابر n²', f: (n) => n * n + 10 * n, g: (n) => n * n, mode: 'O', c: 2, c2: 1, n0: 10 },
  { label: '5n² در برابر n²', f: (n) => 5 * n * n, g: (n) => n * n, mode: 'Omega', c: 1, c2: 1, n0: 1 },
  { label: 'n²−3n در برابر n²', f: (n) => n * n - 3 * n, g: (n) => n * n, mode: 'Theta', c: 0.5, c2: 1, n0: 10 },
  { label: '100n+5 در برابر n²', f: (n) => 100 * n + 5, g: (n) => n * n, mode: 'Omega', c: 1, c2: 1, n0: 1 },
  { label: '2n²−3n+4 در برابر n³', f: (n) => 2 * n * n - 3 * n + 4, g: (n) => n ** 3, mode: 'O', c: 1, c2: 1, n0: 3 },
];

export const CHECK_UP_TO = 2000;

/** بررسی عددی تا n = 2000؛ اولین n که شرط را نقض می‌کند برمی‌گردد. */
export function checkBound(p: Pair): { ok: true } | { ok: false; n: number } {
  for (let n = Math.max(1, p.n0); n <= CHECK_UP_TO; n += 1) {
    const f = p.f(n);
    const g = p.g(n);
    const good = p.mode === 'O' ? f <= p.c * g : p.mode === 'Omega' ? f >= p.c * g : p.c * g <= f && f <= p.c2 * g;
    if (!good) return { ok: false, n };
  }
  return { ok: true };
}
