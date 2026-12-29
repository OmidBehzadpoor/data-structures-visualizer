/**
 * متن فارسی راست‌به‌چپ است؛ تکه‌هایی مثل «2^2 = (2^1)²» یا «[3, 9, 10]» داخل آن جابه‌جا دیده می‌شوند.
 * این تابع هر تکه‌ی غیرفارسی را با نشانه‌های نامرئی Unicode (LRI … PDI) چپ‌به‌راست جدا می‌کند.
 * فقط برای نمایش است؛ متن ذخیره‌شده در مرحله‌ها تغییر نمی‌کند.
 */
export const LRI = '\u2066';
export const PDI = '\u2069';

// حرف‌ها و نشانه‌های فارسی/عربی و نیم‌فاصله؛ رقم‌های فارسی عمداً جزو آن نیستند تا در فرمولی مثل «n = ۱۳» بمانند
const RTL = '\u0590-\u05FF\u0600-\u065F\u066A-\u06EF\u06FA-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFC\u200C\u200F';
const RUN = new RegExp(`[^${RTL}\n]+`, 'g');
const EDGE = /[\s.,:;!?…—–«»✓✗]/; // این‌ها در لبه‌ها مال جمله‌ی فارسی‌اند
const PAIRS: Record<string, string> = { '(': ')', '[': ']', '{': '}' };
const CLOSE = Object.values(PAIRS);

/** پرانتزهایی که جفتشان داخل همین تکه نیست */
function unmatched(t: string) {
  const open: number[] = [], lone = new Set<number>();
  [...t].forEach((c, i) => {
    if (c in PAIRS) open.push(i);
    else if (CLOSE.includes(c)) { const j = open.pop(); if (j === undefined || PAIRS[t[j]!] !== c) { lone.add(i); if (j !== undefined) lone.add(j); } }
  });
  open.forEach((i) => lone.add(i));
  return lone;
}

export function bidi(text: string): string {
  if (!new RegExp(`[${RTL}]`).test(text) && !/[^A-Za-z0-9]/.test(text)) return text;
  // «۴: 30» دو تکه‌ی جداست؛ اگر یک‌جا جدا شود، عددها جای هم را می‌گیرند
  return text.replace(RUN, (run) => run.split(BREAK).map((part, i) => (i % 2 ? part : isolate(part))).join(''));
}

/** دونقطه، نقطه، سه‌نقطه و خط تیره‌ی پیش از فاصله، جمله را می‌برند و جزو فرمول نیستند */
const BREAK = /((?::|\.|…|—)\s+)/;

function isolate(run: string): string {
    let from = 0, to = run.length;
    for (;;) {
      const lone = unmatched(run.slice(from, to));
      if (from < to && (EDGE.test(run[from]!) || lone.has(0))) from++;
      else if (from < to && (EDGE.test(run[to - 1]!) || lone.has(to - 1 - from))) to--;
      else break;
    }
    const core = run.slice(from, to);
    // یک کلمه یا عدد تنها جابه‌جا نمی‌شود؛ عبارت (با فاصله یا نماد) می‌شود
    if (!/[A-Za-z0-9]/.test(core) || !/[^A-Za-z0-9]/.test(core)) return run;
    return run.slice(0, from) + LRI + core + PDI + run.slice(to);
}
