import { expect, test } from '@playwright/test';

test('دسکتاپ: منوی کناری باریک و صحنه پهن می‌ماند', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 850 });
  await page.goto('/#/stack');
  await expect(page.locator('main .stage').first()).toBeVisible();
  expect((await page.locator('aside').first().boundingBox())!.width).toBeLessThan(400);
  expect((await page.locator('main .stage').first().boundingBox())!.width).toBeGreaterThan(300);
});
