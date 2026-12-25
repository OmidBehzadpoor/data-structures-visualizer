import { recorder } from './recorder';

export type RadixState = {
  arr: number[]; // ترتیب فعلی عددها (ورودی همین دور)
  taken: number; // چند عدد از arr تا الآن در صف‌ها قرار گرفته
  queues: number[][]; // ۱۰ صف، هر کدام برای یک رقم
  out: number[]; // عددهایی که در مرحله‌ی جمع‌آوری به آرایه‌ی تازه برگشته‌اند
  pass: number; // دور فعلی؛ صفر یعنی رقم یکان
  digits: number; // تعداد دورها
  phase: 'ready' | 'distribute' | 'collect' | 'done';
};

export const radixCode = `def radix_sort(A):
    m = max(A)
    exp = 1                                   # ارزش رقم فعلی: 1، 10، 100، ...
    while m // exp > 0:                       # یک دور برای هر رقم
        queues = [[] for _ in range(10)]
        for x in A:                           # پخش بر اساس رقم
            queues[(x // exp) % 10].append(x)
        A = []
        for q in queues:                      # جمع‌آوری به ترتیب ورود
            A.extend(q)
        exp *= 10
    return A`;

export const positionNames = ['یکان', 'دهگان', 'صدگان', 'هزارگان'];
export const MAX_RADIX_VALUE = 999;

export const digitAt = (x: number, pass: number) => Math.floor(x / 10 ** pass) % 10;
export const digitCount = (A: readonly number[]) => String(Math.max(0, ...A)).length;
const lastDigits = (p: number) => (p === 0 ? 'رقم یکان' : p === 1 ? 'دو رقم آخر' : `${p + 1} رقم آخر`);

/** آرایه‌ی اول و آرایه‌ی بعد از هر دور (بدون مرحله‌های ریز؛ برای جدول‌ها و آزمون). */
export function radixPasses(A: readonly number[]): number[][] {
  const res = [[...A]];
  let cur = [...A];
  for (let p = 0; p < digitCount(A); p++) {
    const queues: number[][] = Array.from({ length: 10 }, () => []);
    for (const x of cur) queues[digitAt(x, p)]!.push(x);
    cur = queues.flat();
    res.push([...cur]);
  }
  return res;
}

export function radixSteps(A: number[]) {
  const D = digitCount(A), max = Math.max(...A);
  const s: RadixState = { arr: [...A], taken: 0, queues: Array.from({ length: 10 }, () => []), out: [], pass: 0, digits: D, phase: 'ready' };
  const { steps, push } = recorder<RadixState>();
  push(s, 2, D === 1
    ? `بزرگ‌ترین عدد ${max} است و یک رقم دارد، پس یک دور کافی است. در هر دور عددها را بر اساس یک رقم در ۱۰ صف (برای رقم‌های ۰ تا ۹) می‌چینیم.`
    : `بزرگ‌ترین عدد ${max} است و ${D} رقم دارد، پس ${D} دور لازم است. در هر دور عددها را بر اساس یک رقم، از یکان شروع می‌کنیم، در ۱۰ صف (برای رقم‌های ۰ تا ۹) می‌چینیم.`);
  for (let p = 0; p < D; p++) {
    s.pass = p; s.phase = 'distribute'; s.taken = 0; s.out = [];
    push(s, 5, `دور ${p + 1} از ${D}: به رقم ${positionNames[p]} هر عدد نگاه می‌کنیم. ۱۰ صف خالی آماده است.`);
    const from = [...s.arr];
    from.forEach((x, i) => {
      const q = digitAt(x, p);
      s.queues[q]!.push(x); s.taken = i + 1;
      push(s, 7, `رقم ${positionNames[p]}ِ ${x} برابر ${q} است؛ ${x} ته صف ${q} می‌ایستد.`, [`a${i}`, `q${q}`, `d${q}-${s.queues[q]!.length - 1}`]);
    });
    s.phase = 'collect';
    push(s, 8, 'همه‌ی عددها در صف‌ها هستند. آرایه را خالی می‌کنیم تا از صف‌ها، از صف ۰ تا صف ۹، دوباره پر شود.');
    for (let q = 0; q < 10; q++) {
      const list = s.queues[q]!;
      if (!list.length) continue;
      const base = s.out.length;
      s.out.push(...list); s.queues[q] = [];
      push(s, 10, `صف ${q} از جلو به ته خالی شد: ${list.join('، ')}. ترتیب ورودشان حفظ شده است.`, [`q${q}`, ...list.map((_, j) => `o${base + j}`)]);
    }
    s.arr = [...s.out]; s.out = []; s.taken = 0; s.phase = 'ready';
    push(s, 11, p === D - 1
      ? `پایان دور ${p + 1}: عددها بر اساس همه‌ی ${D} رقمشان مرتب شدند.`
      : `پایان دور ${p + 1}: عددها بر اساس ${lastDigits(p)}شان مرتب شده‌اند. حالا رقم ${positionNames[p + 1]} را بررسی می‌کنیم.`);
  }
  s.phase = 'done';
  push(s, 12, `همه‌ی ${D} دور انجام شد و آرایه مرتب است.`);
  return steps;
}
