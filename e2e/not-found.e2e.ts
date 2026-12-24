import { expect, test } from '@playwright/test';

test('مسیر ناشناخته صفحه‌ی ۴۰۴ و بازی جستجوی دودویی را نشان می‌دهد', async ({ page }) => {
  await page.goto('/#/this-page-does-not-exist');

  await expect(page.getByRole('heading', { name: 'این مسیر به جایی وصل نیست!' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'عدد گمشده را پیدا کن' })).toBeVisible();
  await expect(page.getByText('تعداد حدس:')).toContainText('۰ از ۴');

  await page.getByRole('button', { name: 'حدس 8' }).click();
  await expect(page.getByText('تعداد حدس:')).toContainText('۱ از ۴');
});
