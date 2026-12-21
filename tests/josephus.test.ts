import { describe, expect, it } from 'vitest';
import { josephusSteps } from '../src/algorithms/josephus';
import { MAX_PEOPLE, MIN_PEOPLE, SLIDE_ORDER, SLIDE_PEOPLE, SLIDE_SURVIVOR, josephusCode } from '../src/content/josephus';

// شبیه‌سازی مستقل با آرایه (بدون لیست حلقوی) برای مقایسه
function brute(n: number) {
  const ring = Array.from({ length: n }, (_, i) => i + 1);
  const order: number[] = [];
  let i = 0;
  while (ring.length > 1) { i = (i + 1) % ring.length; order.push(ring.splice(i, 1)[0]!); if (i === ring.length) i = 0; }
  return { order, survivor: ring[0]! };
}
const last = (n: number) => josephusSteps(n).at(-1)!.state;

describe('مسئله‌ی ژوزف مطابق شکل اسلاید جلسه‌ی ۷', () => {
  it('۱۳ نفر: ترتیب حذف و بازمانده مثل شکل (Pass 1 تا Final)', () => {
    const s = last(SLIDE_PEOPLE);
    expect(s.order).toEqual(SLIDE_ORDER);
    expect(s.alive).toEqual([SLIDE_SURVIVOR]);
    expect(s.cur).toBe(SLIDE_SURVIVOR);
  });
  it('دورها مثل شکل: ۲،۴،۶،۸،۱۰،۱۲ | ۱،۵،۹،۱۳ | ۷ | ۳', () => {
    const s = last(SLIDE_PEOPLE);
    const pass = (p: number) => s.order.filter((_, i) => s.passOf[i] === p);
    expect(pass(1)).toEqual([2, 4, 6, 8, 10, 12]);
    expect(pass(2)).toEqual([1, 5, 9, 13]);
    expect(pass(3)).toEqual([7]);
    expect(pass(4)).toEqual([3]);
    expect(s.pass).toBe(4);
  });
  it('برای همه‌ی n ها با شبیه‌سازی مستقل یکی است', () => {
    for (let n = MIN_PEOPLE; n <= MAX_PEOPLE; n++) {
      const s = last(n), b = brute(n);
      expect(s.order, `n=${n}`).toEqual(b.order);
      expect(s.alive, `n=${n}`).toEqual([b.survivor]);
      expect(s.num).toBe(1);
      expect(s.status).toBe('ok');
    }
  });
  it('هر حذف خروجی و کم‌شدن num را دارد و n-1 حذف انجام می‌شود', () => {
    const steps = josephusSteps(8);
    const s = steps.at(-1)!.state;
    expect(s.order).toHaveLength(7);
    expect(s.output).toHaveLength(8);
    for (let i = 1; i < steps.length; i++) expect(steps[i]!.state.num).toBeLessThanOrEqual(steps[i - 1]!.state.num);
  });
  it('شماره‌ی خط هر مرحله داخل کد نمایش‌داده‌شده است و کد به نفر بعدی cur ارجاع می‌دهد', () => {
    const lines = josephusCode.split('\n');
    for (const st of josephusSteps(5)) expect(st.codeLine).toBeGreaterThanOrEqual(1), expect(st.codeLine).toBeLessThanOrEqual(lines.length);
    expect(lines[14]).toContain('while cur.next is not cur');
    expect(lines[15]).toContain('removed = cur.next');
    expect(lines[16]).toContain('cur.next = removed.next');
    expect(lines[17]).toContain('cur = cur.next');
    expect(lines[18]).toContain('return cur.id');
  });
  it('دو نفر: نفر ۲ حذف می‌شود و نفر ۱ می‌ماند', () => {
    expect(last(2).order).toEqual([2]);
    expect(last(2).alive).toEqual([1]);
  });
});
