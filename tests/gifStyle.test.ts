/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import { GIF_SVG_STYLE } from '../src/gif/frames';

const views = import.meta.glob<string>('../src/visualizers/*.tsx', { query: '?raw', import: 'default', eager: true });

describe('رنگ‌های GIF', () => {
  it('هر کلاس رنگی که در شکل‌ها استفاده شده، در استایل GIF تعریف شده است', () => {
    const used = new Set(Object.values(views).flatMap((src) => src.match(/\b(?:fill|stroke)-st[a-z0-9-]+/g) ?? []));
    expect(used.size).toBeGreaterThan(5);
    for (const c of used) expect(GIF_SVG_STYLE, c).toContain(`.${c}{`);
  });
});
