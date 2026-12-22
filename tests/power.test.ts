import { describe, expect, it } from 'vitest';
import { powerSteps } from '../src/algorithms/power';
import { MAX_N, MAX_X } from '../src/content/power';

const last = (x: number, n: number) => powerSteps(x, n).at(-1)!.state;

describe('مسئله‌ی توان با تقسیم و حل (اسلاید جلسه‌ی ۱۵)', () => {
  it('مثال درس: 2^8 = 256 با زنجیره‌ی 8، 4، 2، 1، 0', () => {
    const s = last(2, 8);
    expect(s.result).toBe('256');
    expect(s.frames.map((f) => f.n)).toEqual([8, 4, 2, 1, 0]);
    expect(s.frames.map((f) => f.value)).toEqual(['256', '16', '4', '2', '1']);
  });
  it('برای همه‌ی x و n های مجاز با BigInt یکی است', () => {
    for (let x = -MAX_X; x <= MAX_X; x++) for (let n = 0; n <= MAX_N; n++) expect(last(x, n).result, `${x}^${n}`).toBe((BigInt(x) ** BigInt(n)).toString());
  });
  it('n = 0 همان 1 است و فقط یک فریم دارد', () => {
    expect(last(7, 0).result).toBe('1');
    expect(last(7, 0).frames).toHaveLength(1);
  });
  it('تعداد فریم‌ها لگاریتمی است: floor(log2 n) + 2', () => {
    for (let n = 1; n <= MAX_N; n++) expect(last(3, n).frames).toHaveLength(Math.floor(Math.log2(n)) + 2);
  });
  it('تعداد ضرب‌ها از 2·log2(n) بیشتر نمی‌شود و برای n بزرگ از n کمتر است', () => {
    for (let n = 1; n <= MAX_N; n++) expect(last(2, n).muls).toBeLessThanOrEqual(2 * (Math.floor(Math.log2(n)) + 1));
    expect(last(2, 32).muls).toBeLessThan(32);
  });
});
