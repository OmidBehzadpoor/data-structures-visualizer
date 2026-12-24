import { expect, test } from '@playwright/test';

for (const [path, title] of [['avl-tree', 'درخت AVL'], ['b-tree', 'درخت B']]) {
  test(`${title}: درج و حذف با نمایش مرحله‌ای`, async ({ page }) => {
    await page.goto(`/#/${path}`);
    await expect(page.locator('main h1')).toContainText(title);
    const key = page.getByRole('textbox', { name: 'کلید' });
    const sortedKeys = page.getByLabel('کلیدهای مرتب‌شده');

    await key.fill('99');
    await page.getByRole('button', { name: 'درج', exact: true }).click();
    const step = page.getByRole('slider', { name: 'مرحله' });
    await step.press('End');
    await expect(sortedKeys).toContainText('99');
    await expect(step).toBeVisible();

    await page.getByRole('button', { name: 'حذف', exact: true }).click();
    await page.getByRole('slider', { name: 'مرحله' }).press('End');
    await expect(sortedKeys).not.toContainText('99');
  });
}
