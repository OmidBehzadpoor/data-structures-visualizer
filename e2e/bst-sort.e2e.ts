import { expect, test } from '@playwright/test';

test('مرتب‌سازی درختی جواب را پیش از پیمایش لو نمی‌دهد', async ({ page }) => {
  await page.goto('/#/bst-sort');
  const tree = page.getByRole('img', { name: /درخت جستجوی دودویی|درخت خالی/ });
  await expect(tree).toBeVisible();
  await expect(page.getByText('میان‌ترتیب (Inorder) درخت فعلی')).toHaveCount(0);
  await expect(page.locator('[aria-label*="20  30  40"]')).toHaveCount(0);
});

test('صفحه‌ی BST همچنان پیمایش میان‌ترتیب را نشان می‌دهد', async ({ page }) => {
  await page.goto('/#/bst');
  await expect(page.getByText('میان‌ترتیب (Inorder) درخت فعلی').first()).toBeVisible();
});

test('قاب درخت هنگام درج تغییر اندازه نمی‌دهد', async ({ page }) => {
  await page.goto('/#/bst-sort');
  await page.getByRole('button', { name: 'بدترین حالت (درخت اریب)' }).click();
  const tree = page.getByRole('img', { name: /درخت جستجوی دودویی|درخت خالی/ });
  const first = await tree.getAttribute('viewBox');
  const next = page.getByRole('button', { name: /قدم بعد/ }).first();
  while (await next.isEnabled()) {
    await next.click();
    expect(await tree.getAttribute('viewBox')).toBe(first);
  }
});
