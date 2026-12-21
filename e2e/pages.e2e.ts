import { expect, test } from '@playwright/test';
import { chapterGroups } from '../src/content/chapters';
import { collectErrors } from './helpers';

const routes = chapterGroups.flatMap((g) => g.chapters).filter((c) => c.path).map((c) => c.path!);

for (const [name, size] of [['دسکتاپ', { width: 1280, height: 900 }], ['موبایل', { width: 390, height: 800 }]] as const) {
  test.describe(`باز شدن همه‌ی صفحه‌ها (${name})`, () => {
    test.use({ viewport: size });
    for (const path of [...routes, '/']) {
      test(path, async ({ page }) => {
        const errs = collectErrors(page);
        await page.goto(`/#${path}`);
        await expect(page.locator('main h1').first()).toBeVisible();
        const { sw, cw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
        expect(sw, 'نباید اسکرول افقی داشته باشد').toBeLessThanOrEqual(cw + 1);
        expect(errs).toEqual([]);
      });
    }
  });
}
