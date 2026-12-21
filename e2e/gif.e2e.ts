import { expect, test } from '@playwright/test';
import { collectErrors, countGifFrames } from './helpers';

const exportButton = (page: import('@playwright/test').Page) => page.getByRole('button', { name: /دریافت GIF|در حال ساخت/ });

test('GIF مرتب‌سازی همه‌ی مرحله‌ها را دارد (نه فقط ۱۲۰ فریم)', async ({ page }) => {
  const errs = collectErrors(page);
  await page.goto('/#/bubble-sort');
  const steps = Number(await page.locator('input[type=range]').getAttribute('max')) + 1;
  expect(steps, 'مثال پیش‌فرض باید بلندتر از سقف قدیمی باشد').toBeGreaterThan(120);
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 60_000 }), page.getByRole('button', { name: /دریافت GIF/ }).click()]);
  const path = await dl.path();
  const buf = (await import('node:fs')).readFileSync(path);
  expect(buf.subarray(0, 6).toString()).toBe('GIF89a');
  expect(countGifFrames(buf)).toBe(steps);
  expect(errs).toEqual([]);
});

test('دکمه‌ی «لغو» ساخت GIF را متوقف می‌کند و فایلی دانلود نمی‌شود', async ({ page }) => {
  await page.goto('/#/stack');
  for (let i = 1; i <= 6; i++) {
    await page.getByLabel('مقدار').fill(String(i));
    await page.getByRole('button', { name: /^push/ }).click();
  }
  await page.getByRole('button', { name: /دریافت GIF/ }).click();
  const cancel = page.getByRole('button', { name: 'لغو' });
  await expect(cancel).toBeVisible();
  const downloaded = page.waitForEvent('download', { timeout: 4000 }).then(() => true, () => false);
  await cancel.click();
  await expect(page.getByRole('button', { name: /دریافت GIF/ })).toBeVisible({ timeout: 15_000 });
  expect(await downloaded).toBe(false);
  await expect(page.getByRole('alert')).toHaveCount(0);
});
