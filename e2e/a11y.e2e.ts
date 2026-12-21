import { expect, test } from '@playwright/test';

test('پیوند «پرش به محتوا» با کیبورد کار می‌کند و آدرس صفحه را خراب نمی‌کند', async ({ page }) => {
  await page.goto('/#/bst');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'پرش به محتوای اصلی' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  expect(page.url()).toContain('#/bst');
});

test('اولین سرتیتر صفحه h1 است (منوی کنار h2 قبل از آن ندارد)', async ({ page }) => {
  await page.goto('/#/heap');
  await expect(page.locator('main h1')).toBeVisible(); // صفحه تنبل بارگذاری می‌شود
  const first = await page.evaluate(() => document.querySelector('h1,h2,h3,h4')?.tagName);
  expect(first).toBe('H1');
});

test('کلید تم ایموجی ندارد و رنگ نوار موبایل با تم عوض می‌شود', async ({ page }) => {
  await page.goto('/#/');
  const sw = page.getByRole('switch', { name: 'حالت تیره' });
  expect(await sw.textContent()).not.toMatch(/\p{Extended_Pictographic}/u);
  const color = () => page.locator('meta[name="theme-color"]').getAttribute('content');
  const before = await color();
  await sw.click();
  const after = await color();
  expect(after).not.toBe(before);
  expect(after).toMatch(/^#[0-9a-f]{6}$/i);
});
