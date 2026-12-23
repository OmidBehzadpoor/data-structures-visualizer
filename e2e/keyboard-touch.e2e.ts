import { expect, test, type Page } from '@playwright/test';
import { chapterGroups } from '../src/content/chapters';
import { collectErrors } from './helpers';

const routes = chapterGroups.flatMap((g) => g.chapters).filter((c) => c.path).map((c) => c.path!);
const step = (page: Page) => page.getByRole('tabpanel').first().locator('text=/^مرحله .* از /').first();
const at = (n: string) => new RegExp(`^مرحله ${n} از `);
const open = async (page: Page, path: string) => { await page.goto('/#' + path); await page.locator('h1').first().waitFor(); };

test.describe('کیبورد (دسکتاپ)', () => {
  test('جهت‌نماها مرحله را عوض می‌کنند؛ Space و Home/End داخل شبیه‌ساز کار می‌کنند', async ({ page }) => {
    const errors = collectErrors(page);
    await open(page, '/josephus');
    await page.keyboard.press('ArrowRight');
    await expect(step(page)).toHaveText(at('۲'));
    await page.keyboard.press('ArrowLeft');
    await expect(step(page)).toHaveText(at('۱'));
    await page.getByRole('group', { name: 'صحنه‌ی شبیه‌ساز' }).focus();
    await page.keyboard.press('End');
    await expect(step(page)).toHaveText(/^مرحله (\S+) از \1$/);
    await page.keyboard.press('Home');
    await expect(step(page)).toHaveText(at('۱'));
    await page.keyboard.press('Space');
    await expect(page.getByRole('button', { name: 'توقف' })).toBeVisible();
    await page.keyboard.press('Space');
    await expect(page.getByRole('button', { name: 'پخش', exact: true })).toBeVisible();
    expect(errors).toEqual([]);
  });
  test('در صفحه‌ی مرتب‌سازی حبابی هر جهت‌نما فقط یک قدم است', async ({ page }) => {
    await open(page, '/bubble-sort');
    await page.getByRole('button', { name: 'قدم بعد' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('text=/^مرحله ۲ از /')).toBeVisible();
  });
  test('جهت‌نما داخل کادر ورودی مرحله را عوض نمی‌کند', async ({ page }) => {
    await open(page, '/josephus');
    await page.locator('#people').focus();
    await page.keyboard.press('ArrowRight');
    await expect(step(page)).toHaveText(at('۱'));
  });
  test('تب‌ها با جهت‌نما جابه‌جا می‌شوند و عنوان مرورگر نام صفحه را دارد', async ({ page }) => {
    await open(page, '/merge-sort');
    await expect(page).toHaveTitle(/مرتب‌سازی ادغامی/);
    await page.getByRole('tab', { name: 'شبیه‌ساز' }).focus();
    await page.keyboard.press('ArrowLeft'); // راست‌به‌چپ: چپ یعنی تب بعدی
    await expect(page.getByRole('tab', { name: 'توضیح' })).toBeFocused();
    await expect(page.getByRole('tab', { name: 'توضیح' })).toHaveAttribute('aria-selected', 'true');
  });
});

test.describe('گوشی (لمسی)', () => {
  test.use({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });

  test('هیچ صفحه‌ای اسکرول افقی ندارد و دکمه‌ها دست‌کم ۴۴ پیکسل‌اند', async ({ page }) => {
    for (const path of ['/', ...routes]) {
      await open(page, path);
      const bad = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        small: [...document.querySelectorAll<HTMLElement>('button:not([role=switch]), [role=tab], summary')]
          .filter((e) => e.getClientRects().length && e.getBoundingClientRect().height < 43.5).map((e) => e.textContent?.trim() || e.getAttribute('aria-label')),
      }));
      expect(bad, path).toEqual({ overflow: 0, small: [] });
    }
  });
  test('استراسن ۴×۴ هم از صفحه بیرون نمی‌زند', async ({ page }) => {
    await open(page, '/strassen');
    await page.getByRole('button', { name: '۴×۴' }).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  });
  test('کشیدن انگشت روی صحنه مرحله را عوض می‌کند', async ({ page }) => {
    await open(page, '/josephus');
    const swipe = (dx: number) => page.locator('.stage').first().evaluate((el, d) => {
      const t = (x: number) => new Touch({ identifier: 1, target: el, clientX: x, clientY: 200 });
      el.dispatchEvent(new TouchEvent('touchstart', { touches: [t(200)], bubbles: true }));
      el.dispatchEvent(new TouchEvent('touchend', { changedTouches: [t(200 + d)], bubbles: true }));
    }, dx);
    await swipe(-120);
    await expect(step(page)).toHaveText(at('۲'));
    await swipe(120);
    await expect(step(page)).toHaveText(at('۱'));
  });
  test('بزرگ‌نمایی، شکل ریز را خوانا و قابل جابه‌جایی می‌کند', async ({ page }) => {
    await open(page, '/merge-sort');
    const svg = page.locator('.stage svg[role=img]').first();
    const before = (await svg.boundingBox())!.width;
    await page.getByRole('button', { name: 'بزرگ‌نمایی شکل' }).click();
    expect((await svg.boundingBox())!.width).toBeGreaterThan(before * 1.5);
    expect(await page.locator('.stage').first().evaluate((e) => e.scrollWidth > e.clientWidth)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    await page.getByRole('button', { name: 'بزرگ‌نمایی شکل' }).click();
    expect((await svg.boundingBox())!.width).toBeCloseTo(before, 0);
  });
  test('دکمه‌های پخش هنگام دیدن صحنه پایین صفحه می‌مانند', async ({ page }) => {
    await open(page, '/josephus');
    await page.locator('.stage').first().evaluate((e) => e.scrollIntoView());
    const box = (await page.getByRole('button', { name: 'قدم بعد' }).boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(740);
  });
  test('منوی گوشی با Escape بسته می‌شود و پشت آن غیرفعال است', async ({ page }) => {
    await open(page, '/stack');
    const menu = page.getByRole('button', { name: 'منوی فصل‌ها' });
    await menu.click();
    await expect(page.locator('main')).toHaveAttribute('inert', '');
    await page.keyboard.press('Escape');
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await expect(menu).toBeFocused();
    await expect(page.locator('main')).not.toHaveAttribute('inert', '');
  });
  test('فایل‌های نصب روی صفحه‌ی گوشی در دسترس‌اند', async ({ page, request }) => {
    await open(page, '/');
    const manifest = await (await request.get('/manifest.webmanifest')).json();
    for (const icon of [...manifest.icons.map((i: { src: string }) => i.src), './apple-touch-icon.png'])
      expect((await request.get('/' + icon.replace('./', ''))).ok(), icon).toBe(true);
  });
});
