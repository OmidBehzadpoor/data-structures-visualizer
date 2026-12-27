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

test('مرتب‌سازی مبنایی: مثال، ورودی دلخواه و خطای عدد منفی', async ({ page }) => {
  await page.goto('/#/radix-sort');
  const stage = page.locator('main svg[role="img"]').first();
  const toEnd = async () => page.locator('input[type="range"]').fill(await page.locator('input[type="range"]').getAttribute('max') ?? '0');
  await toEnd();
  await expect(stage).toHaveAttribute('aria-label', 'مرتب شد: 2 24 45 66 75 90 170 802');
  await page.getByLabel('آرایه', { exact: true }).fill('31 12 31 52 5');
  await page.getByRole('button', { name: 'اجرا با این داده' }).click();
  await toEnd();
  await expect(stage).toHaveAttribute('aria-label', 'مرتب شد: 5 12 31 31 52');
  await page.getByLabel('آرایه', { exact: true }).fill('4 -2 9');
  await page.getByRole('button', { name: 'اجرا با این داده' }).click();
  await expect(page.getByRole('alert')).toContainText('نامنفی');
  await expect(stage).toHaveAttribute('aria-label', 'مرتب شد: 5 12 31 31 52');
});

test('مرتب‌سازی مبنایی: ماشین‌حساب مبنا بهترین مبنا را علامت می‌زند', async ({ page }) => {
  await page.goto('/#/radix-sort');
  await page.getByRole('tab', { name: 'تحلیل' }).click();
  await page.getByLabel('تعداد عددها (n)').fill('1000');
  await page.getByLabel('بزرگ‌ترین مقدار (m)').fill('999');
  const best = page.locator('tr', { hasText: '✓' });
  await expect(best).toHaveCount(1);
  await expect(best.locator('td').first()).toHaveText(/۱.?۰۲۴/);
  await page.getByLabel('تعداد عددها (n)').fill('abc');
  await expect(page.getByRole('alert')).toBeVisible();
});

test('مرتب‌سازی سریع: ستون‌ها، حباب جابه‌جایی، درخت بازگشت و آزمایش تحلیل', async ({ page }) => {
  await page.goto('/#/quick-sort');
  const range = page.locator('main input[type="range"]').first();
  const lens = page.locator('.lens');
  const max = Number(await range.getAttribute('max'));
  let seen = false;
  for (let i = 0; i <= max && !seen; i++) {
    await range.fill(String(i));
    seen = (await lens.count()) > 0;
  }
  expect(seen).toBe(true);
  await range.fill(String(max));
  await expect(page.getByRole('img', { name: 'آرایه: 2, 3, 5, 6, 8, 10, 11, 13' })).toBeVisible();
  await expect(page.getByText('درخت بازگشت (هر ردیف')).toBeVisible();
  await page.getByRole('tab', { name: 'تحلیل' }).click();
  // آزمایش جزو مطالب درس نیست و در بخش بسته‌ی «برای علاقه‌مندان» است
  await expect(page.getByRole('button', { name: 'همه برابر' })).toBeHidden();
  await page.getByText('آزمایش تعداد مقایسه‌ها').click();
  await page.getByRole('button', { name: 'همه برابر' }).click();
  await expect(page.getByRole('button', { name: 'همه برابر' })).toHaveAttribute('aria-pressed', 'true');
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

test('مرتب‌سازی سریع: محور پیش‌فرض اولین عنصر است و میانه‌ی سه برچسب علاقه‌مندان دارد', async ({ page }) => {
  await page.goto('/#/quick-sort');
  await expect(page.getByRole('radio', { name: 'اولین عنصر (روش درس)' })).toBeChecked();
  await expect(page.locator('label', { hasText: 'میانه‌ی سه' })).toContainText('برای علاقه‌مندان');
  await expect(page.getByText('x ← A[p]', { exact: false }).first()).toBeVisible();
  await page.getByRole('radio', { name: 'تصادفی' }).check();
  await expect(page.getByText('k ← random-number(p..q)', { exact: false }).first()).toBeVisible();
});
