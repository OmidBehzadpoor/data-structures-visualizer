import { expect, test } from '@playwright/test';

test('AVL: درج و حذف روی درخت فعلی انجام می‌شود', async ({ page }) => {
  await page.goto('/#/avl');
  const stage = page.locator('main svg[role="img"]').first();
  await page.getByRole('button', { name: 'درخت خالی' }).click();
  await page.getByLabel('عدد', { exact: true }).fill('3 2 1');
  await page.getByRole('button', { name: 'درج', exact: true }).click();
  await page.locator('input[type="range"]').fill(await page.locator('input[type="range"]').getAttribute('max') ?? '0');
  await expect(stage).toHaveAttribute('aria-label', 'درخت AVL با ۳ گره و ارتفاع ۲');
  await page.getByLabel('عدد', { exact: true }).fill('2');
  await page.getByRole('button', { name: 'حذف', exact: true }).click();
  await page.locator('input[type="range"]').fill(await page.locator('input[type="range"]').getAttribute('max') ?? '0');
  await expect(stage).toHaveAttribute('aria-label', 'درخت AVL با ۲ گره و ارتفاع ۲');
});

test('B-tree: تغییر مرتبه تعداد سطح‌ها را عوض می‌کند', async ({ page }) => {
  await page.goto('/#/b-tree');
  const stage = page.locator('main svg[role="img"]').first();
  const toEnd = async () => page.locator('input[type="range"]').fill(await page.locator('input[type="range"]').getAttribute('max') ?? '0');
  await toEnd();
  await expect(stage).toHaveAttribute('aria-label', /۹ کلید و ۳ سطح/);
  await page.getByRole('button', { name: '۵', exact: true }).click();
  await toEnd();
  await expect(stage).toHaveAttribute('aria-label', /۹ کلید و ۲ سطح/);
});

test('آدرس ناشناخته صفحه‌ی ۴۰۴ و بازی را نشان می‌دهد', async ({ page }) => {
  await page.goto('/#/nothing-here');
  await expect(page.locator('main h1')).toContainText('۴۰۴');
  // صفحه تنبل بارگذاری می‌شود؛ تا آماده‌شدن شنونده‌ی کیبورد دوباره تلاش می‌کنیم
  await expect(async () => {
    await page.keyboard.press('ArrowUp');
    await expect(page.getByRole('button', { name: 'توقف' })).toBeVisible({ timeout: 500 });
  }).toPass();
  await page.getByRole('link', { name: 'بازگشت به صفحه‌ی اصلی' }).click();
  await expect(page.locator('main h1')).not.toContainText('۴۰۴');
});
