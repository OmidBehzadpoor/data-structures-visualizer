import { expect, test } from '@playwright/test';
import { installSoundCounter } from './helpers';

test('صدا پخش می‌شود، با کلید بلندگو خاموش می‌شود و بعد از رفرش هم خاموش می‌ماند', async ({ page }) => {
  const sounds = await installSoundCounter(page);
  await page.goto('/#/bubble-sort');
  await page.getByRole('tab', { name: 'توضیح' }).click();
  await expect.poll(sounds, { message: 'کلیک تب باید صدا داشته باشد' }).toBeGreaterThan(0);

  await page.getByRole('switch', { name: 'صدا' }).click();
  await expect(page.getByRole('switch', { name: 'صدا' })).toHaveAttribute('aria-checked', 'false');
  const muted = await sounds();
  await page.getByRole('tab', { name: 'شبیه‌ساز' }).click();
  await page.getByRole('button', { name: 'قدم بعد' }).click();
  await page.waitForTimeout(500);
  expect(await sounds()).toBe(muted);

  await page.reload();
  await expect(page.getByRole('switch', { name: 'صدا' })).toHaveAttribute('aria-checked', 'false');
});

test('پخش خودکار شبیه‌ساز برای هر مرحله صدا دارد', async ({ page }) => {
  const sounds = await installSoundCounter(page);
  await page.goto('/#/bubble-sort');
  await page.getByRole('button', { name: 'پخش', exact: true }).click(); // خودش یک صدا دارد؛ بقیه برای مرحله‌هاست
  const first = await sounds();
  await expect.poll(sounds, { timeout: 8000 }).toBeGreaterThan(first + 3);
});
