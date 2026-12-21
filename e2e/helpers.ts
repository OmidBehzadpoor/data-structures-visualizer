import type { Page } from '@playwright/test';

/** خطاهایی که نباید دیده شوند. بارگذاری فونت گوگل در محیط بدون اینترنت خطا می‌دهد و نادیده گرفته می‌شود. */
export function collectErrors(page: Page): string[] {
  const errs: string[] = [];
  page.on('pageerror', (e) => errs.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (!['error', 'warning'].includes(m.type())) return;
    const t = m.text();
    if (/ERR_NAME_NOT_RESOLVED|ERR_INTERNET_DISCONNECTED|fonts\.(googleapis|gstatic)/.test(t)) return;
    errs.push(`${m.type()}: ${t.slice(0, 200)}`);
  });
  return errs;
}

/** تعداد فریم‌های یک GIF (بلوک‌های «توصیف تصویر»)، با پیمایش درست ساختار فایل. */
export function countGifFrames(buf: Buffer): number {
  let p = 13;
  if (buf[10]! & 0x80) p += 3 * (1 << ((buf[10]! & 7) + 1));
  let frames = 0;
  const skipSubBlocks = () => { while (buf[p]) p += buf[p]! + 1; p++; };
  while (p < buf.length) {
    const b = buf[p++];
    if (b === 0x3b) break;
    if (b === 0x21) { p++; skipSubBlocks(); } // افزونه
    else if (b === 0x2c) {
      frames++;
      const flags = buf[p + 8]!; p += 9;
      if (flags & 0x80) p += 3 * (1 << ((flags & 7) + 1));
      p++; skipSubBlocks(); // کمینه‌ی اندازه‌ی کد LZW و داده
    } else throw new Error(`بلوک ناشناخته در GIF: ${b}`);
  }
  return frames;
}

/** شمارنده‌ی صداها: هر منبع صوتی که شروع شود یک واحد می‌شمارد (قبل از باز شدن صفحه نصب شود). */
export async function installSoundCounter(page: Page) {
  await page.addInitScript(() => {
    (window as unknown as { __sounds: number }).__sounds = 0;
    const start = AudioScheduledSourceNode.prototype.start;
    AudioScheduledSourceNode.prototype.start = function (...a: Parameters<typeof start>) {
      (window as unknown as { __sounds: number }).__sounds++;
      return start.apply(this, a);
    };
  });
  return () => page.evaluate(() => (window as unknown as { __sounds: number }).__sounds);
}
