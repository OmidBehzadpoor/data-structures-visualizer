import { recorder } from './recorder';

export type TournamentState = {
  t: (number | null)[][]; // t[i][d]: حریف بازیکن i در روز d (از صفر)
  size: number; // اندازه‌ی گروهی که اکنون ساخته می‌شود
  fresh: string[]; // خانه‌هایی که در این مرحله پر شدند
};

export const tournamentCode = `def schedule(n):               # n = 2^k
    if n == 1:
        return [[]]            # no games
    half = n // 2
    T = schedule(half)
    A = [row[:] for row in T]                   # days 1..half-1
    B = [[p + half for p in row] for row in T]
    for d in range(half):                       # days half..n-1
        for i in range(half):
            A[i].append(half + (i + d) % half)
            B[(i + d) % half].append(i)
    return A + B`;

const fa = (n: number) => n.toLocaleString('fa-IR');

export function tournamentSteps(n: number) {
  const s: TournamentState = { t: Array.from({ length: n }, () => Array<number | null>(n - 1).fill(null)), size: n, fresh: [] };
  const { steps, push } = recorder<TournamentState>();
  const say = (line: number, msg: string) => { push(s, line, msg, []); s.fresh = []; };
  const set = (i: number, d: number, v: number) => { s.t[i]![d] = v; s.fresh.push(`${i},${d}`); };

  /** برنامه‌ی بازیکن‌های lo تا lo+size−1 را می‌سازد */
  const solve = (lo: number, size: number) => {
    s.size = size;
    const names = `\u2066P${lo + 1}\u2069 تا \u2066P${lo + size}\u2069`;
    if (size === 1) return;
    const half = size / 2;
    if (half > 1) say(5, `گروه ${names} را دو نیم می‌کنیم و برنامه‌ی هر نیمه را جدا می‌سازیم.`);
    solve(lo, half);
    // در کد، نیمه‌ی دوم از روی نیمه‌ی اول با افزودن half ساخته می‌شود
    for (let i = 0; i < half; i++) for (let d = 0; d < half - 1; d++) set(lo + half + i, d, s.t[lo + i]![d]! + half);
    s.size = size;
    if (half > 1) say(7, `برنامه‌ی نیمه‌ی دوم همان برنامه‌ی نیمه‌ی اول است که شماره‌ی حریف‌ها ${fa(half)} تا زیاد شده.`);
    for (let d = 0; d < half; d++) {
      for (let i = 0; i < half; i++) {
        const j = (i + d) % half;
        set(lo + i, half - 1 + d, lo + half + j);
        set(lo + half + j, half - 1 + d, lo + i);
      }
      say(10, `روز ${fa(half + d)} برای ${names}: هر بازیکن نیمه‌ی اول با یکی از نیمه‌ی دوم بازی می‌کند (جابه‌جایی ${fa(d)}).`);
    }
  };

  say(1, `${fa(n)} بازیکن داریم و ${fa(n - 1)} روز.`);
  solve(0, n);
  say(12, `برنامه کامل شد: هر دو بازیکن دقیقاً یک بار با هم بازی می‌کنند.`);
  return steps;
}
