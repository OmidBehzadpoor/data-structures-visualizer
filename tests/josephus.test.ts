import { describe, expect, it } from 'vitest';
import { josephusSteps } from '../src/algorithms/josephus';
import { MAX_K, MAX_PEOPLE, MIN_K, MIN_PEOPLE, SLIDE_K, SLIDE_ORDER, SLIDE_PEOPLE, SLIDE_SURVIVOR, josephusCode } from '../src/content/josephus';

// شبیه‌سازی مستقل با آرایه (بدون لیست حلقوی) برای مقایسه
function brute(n: number, k: number) {
  const ring = Array.from({ length: n }, (_, i) => i + 1);
  const order: number[] = [];
  let i = 0;
  while (ring.length > 1) { i = (i + k - 1) % ring.length; order.push(ring.splice(i, 1)[0]!); }
  return { order, survivor: ring[0]! };
}
const last = (n: number, k: number) => josephusSteps(n, k).at(-1)!.state;

describe('مسئله‌ی ژوزف', () => {
  it('مثال درس: ۱۳ نفر و k = ۲ ← ترتیب بیرون‌رفتن و نفر باقی‌مانده مثل شکل اسلاید', () => {
    const s = last(SLIDE_PEOPLE, SLIDE_K);
    expect(s.order).toEqual(SLIDE_ORDER);
    expect(s.alive).toEqual([SLIDE_SURVIVOR]);
    expect(s.cur).toBe(SLIDE_SURVIVOR);
  });
  it('برای همه‌ی n و k های مجاز با شبیه‌سازی مستقل یکی است', () => {
    for (let n = MIN_PEOPLE; n <= MAX_PEOPLE; n++) {
      for (let k = MIN_K; k <= MAX_K; k++) {
        const s = last(n, k), b = brute(n, k);
        expect(s.order, `n=${n} k=${k}`).toEqual(b.order);
        expect(s.alive, `n=${n} k=${k}`).toEqual([b.survivor]);
        expect(s.num).toBe(1);
        expect(s.status).toBe('ok');
      }
    }
  });
  it('نمونه‌های شناخته‌شده: ۷ نفر و k = ۳ ← نفر ۴؛ هر k = ۱ ← نفر آخر', () => {
    expect(last(7, 3).order).toEqual([3, 6, 2, 7, 5, 1]);
    expect(last(7, 3).alive).toEqual([4]);
    expect(last(10, 1).alive).toEqual([10]);
  });
  it('هر بیرون‌رفتن خروجی دارد و num هیچ‌وقت زیاد نمی‌شود', () => {
    const steps = josephusSteps(8, 3);
    const s = steps.at(-1)!.state;
    expect(s.order).toHaveLength(7);
    expect(s.output).toHaveLength(8);
    for (let i = 1; i < steps.length; i++) expect(steps[i]!.state.num).toBeLessThanOrEqual(steps[i - 1]!.state.num);
  });
  it('شمارش از خود نفر ۱ شروع می‌شود: با k = ۱ اولین کسی که شمرده و حذف می‌شود نفر ۱ است', () => {
    const first = josephusSteps(10, 1).find((st) => st.state.count === 1)!.state;
    expect(first.cur).toBe(1);
    expect(first.target).toBe(1);
    expect(first.prev).toBe(10);
  });
  it('در هر شمارش، cur همان نفری است که شمرده می‌شود و در شمارش k همان cur حذف می‌شود', () => {
    for (const [n, k] of [[10, 1], [10, 2], [7, 3], [5, 7]] as const) {
      const counts = josephusSteps(n, k).filter((st) => st.codeLine === 16 || st.codeLine === 18);
      expect(counts).toHaveLength((n - 1) * k);
      const alive = Array.from({ length: n }, (_, i) => i + 1);
      let from = 0; // اندیس کسی که شمارش ۱ این دور است
      for (let r = 0; r < n - 1; r++) {
        for (let j = 1; j <= k; j++) expect(counts[r * k + j - 1]!.state.cur, `n=${n} k=${k} r=${r} j=${j}`).toBe(alive[(from + j - 1) % alive.length]);
        const out = (from + k - 1) % alive.length;
        expect(counts[r * k + k - 1]!.state.target).toBe(alive[out]);
        alive.splice(out, 1);
        from = out % alive.length;
      }
    }
  });
  it('شماره‌ی خط هر مرحله داخل کد است و خط‌ها همان دستورها را نشان می‌دهند', () => {
    const lines = josephusCode.split('\n');
    for (const st of josephusSteps(5, 3)) { expect(st.codeLine).toBeGreaterThanOrEqual(1); expect(st.codeLine).toBeLessThanOrEqual(lines.length); }
    expect(lines[6]).toContain('head = Node(1)');
    expect(lines[11]).toContain('prev.next = head');
    expect(lines[12]).toContain('cur = head');
    expect(lines[14]).toContain('while cur.next is not cur');
    expect(lines[15]).toContain('for _ in range(k - 1)');
    expect(lines[17]).toContain('cur = cur.next');
    expect(lines[18]).toContain('prev.next = cur.next');
    expect(lines[19]).toContain('cur = cur.next');
    expect(lines[20]).toContain('return cur.id');
  });
  it('دو نفر: k = ۲ ← نفر ۲ بیرون می‌رود و نفر ۱ می‌ماند', () => {
    expect(last(2, 2).order).toEqual([2]);
    expect(last(2, 2).alive).toEqual([1]);
  });
});
