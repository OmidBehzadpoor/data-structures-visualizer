import { expect, test } from '@playwright/test';
import { chapterGroups } from '../src/content/chapters';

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

test('جستجوی بدون نتیجه هم وضعیت باز را برای combobox اعلام می‌کند', async ({ page }) => {
  await page.goto('/#/');
  const search = page.getByRole('combobox', { name: 'جستجو در فصل‌ها' });
  await expect(search).toHaveAttribute('aria-keyshortcuts', '/');
  await search.fill('هیچ‌چیز-برای-پیدا-شدن');
  await expect(search).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('listbox', { name: 'نتیجه‌ها' })).toContainText('چیزی پیدا نشد.');
  await search.fill('');
  await expect(search).toHaveAttribute('aria-expanded', 'false');
});

test('فصل‌های صفحه‌ی اصلی در کارت‌های قابل‌اسکن نمایش داده می‌شوند', async ({ page }) => {
  await page.goto('/#/');
  await expect(page.getByRole('heading', { name: 'فصل‌ها', level: 2 })).toBeVisible();
  await expect(page.getByRole('article')).toHaveCount(chapterGroups.length);
  await expect(page.getByRole('article').first().getByRole('link', { name: /مرتب‌سازی حبابی/ })).toBeVisible();
});

test('منوی موبایل به فهرستش وصل است و تب‌های باریک اسکرول می‌شوند نه بیرون می‌زنند', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/#/bubble-sort');
  const menuButton = page.getByRole('button', { name: 'منوی فصل‌ها' });
  await expect(menuButton).toHaveAttribute('aria-controls', 'chapter-menu');
  await expect(page.locator('#chapter-menu')).toHaveCount(1);
  const { sw, cw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  expect(sw).toBeLessThanOrEqual(cw + 1);
});
