import { describe, expect, it } from 'vitest';
import { chapterGroups } from '../src/content/chapters';
import { normalize, siteSearch } from '../src/content/siteSearch';

const paths = (q: string) => siteSearch(q).map((h) => h.path);

describe('جستجوی سایت', () => {
  it('ورودی خالی یا بی‌نتیجه', () => {
    expect(siteSearch('')).toEqual([]);
    expect(siteSearch('   ')).toEqual([]);
    expect(siteSearch('zzzzqqq')).toEqual([]);
  });
  it('فارسی و انگلیسی', () => {
    expect(paths('پشته')).toContain('/stack');
    expect(paths('LIFO')[0]).toBe('/stack');
    expect(paths('heapsort')).toContain('/heap');
    expect(paths('master theorem')).toContain('/recursion');
    expect(paths('قضیه اصلی')).toContain('/recursion');
  });
  it('نیم‌فاصله، حرف عربی و رقم', () => {
    expect(paths('مرتب سازی حبابی')).toContain('/bubble-sort');
    expect(paths('مرتبسازی حبابي')).toContain('/bubble-sort');
    expect(paths('درهم‌سازی')).toContain('/hash');
    expect(normalize('كيك ۱۲٣')).toBe('کیک 123');
  });
  it('هر فصل ساخته‌شده با نام خودش پیدا می‌شود و تعداد نتیجه محدود است', () => {
    for (const c of chapterGroups.flatMap((g) => g.chapters).filter((c) => c.path)) expect(paths(c.title)).toContain(c.path);
    expect(siteSearch('درخت').length).toBeLessThanOrEqual(6);
    expect(siteSearch('الف'.repeat(500))).toEqual([]);
  });
});
