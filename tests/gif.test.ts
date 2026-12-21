import { describe, expect, it } from 'vitest';
import { createGifWriter, fitRgba, MAX_GIF_FRAMES, pickFrames, type Rgba } from '../src/gif/frames';

const solid = (w: number, h: number, v: number): Rgba => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4).fill(v) });

describe('انتخاب مرحله‌ها برای GIF', () => {
  it('همه‌ی مرحله‌ها را برمی‌دارد (حتی بیشتر از ۱۲۰ و ۴۰ تا)', () => {
    expect(pickFrames(177)).toEqual(Array.from({ length: 177 }, (_, i) => i));
    expect(pickFrames(83).length).toBe(83);
    expect(pickFrames(1)).toEqual([0]);
  });
  it('فقط بالای سقف ایمنی نمونه‌برداری می‌کند و اولین و آخرین مرحله را نگه می‌دارد', () => {
    const p = pickFrames(MAX_GIF_FRAMES * 3);
    expect(p.length).toBe(MAX_GIF_FRAMES);
    expect(p[0]).toBe(0);
    expect(p.at(-1)).toBe(MAX_GIF_FRAMES * 3 - 1);
    expect(new Set(p).size).toBe(p.length);
  });
});

describe('اندازه‌ی فریم‌ها', () => {
  it('فریم کوتاه‌تر پر می‌شود و بلندتر بریده می‌شود، فریم هم‌اندازه دست‌نخورده می‌ماند', () => {
    const same = solid(4, 4, 9);
    expect(fitRgba(same, 4, 4)).toBe(same);
    const tall = fitRgba(solid(4, 2, 7), 4, 5);
    expect(tall.height).toBe(5);
    expect(tall.data.length).toBe(4 * 5 * 4);
    expect(tall.data[0]).toBe(7);
    expect(fitRgba(solid(4, 9, 3), 4, 5).data.length).toBe(4 * 5 * 4);
  });
  it('نویسنده‌ی GIF همه‌ی فریم‌ها را می‌نویسد، حتی اگر اندازه‌شان فرق کند', async () => {
    const w = await createGifWriter();
    for (let i = 0; i < 200; i++) w.add(solid(8, i % 3 === 0 ? 10 : 8, i), 100);
    expect(w.count).toBe(200);
    const blob = w.finish();
    expect(blob.size).toBeGreaterThan(200);
    expect(blob.type).toBe('image/gif');
  });
});
