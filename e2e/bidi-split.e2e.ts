import { expect, test } from '@playwright/test';

// هر تکه‌ی چپ‌به‌راستِ پیام باید روی صفحه واقعاً از چپ به راست دیده شود
for (const path of ['/power', '/merge-sort', '/strassen']) {
  test(`فرمول‌ها و فهرست‌ها در پیام‌های ${path} برعکس دیده نمی‌شوند`, async ({ page }) => {
    await page.goto('/#' + path);
    await page.locator('h1').waitFor();
    const slider = page.locator('input[type=range]').first();
    const max = Number(await slider.getAttribute('max'));
    let checked = 0;
    for (let i = 0; i <= max; i += Math.max(1, Math.floor(max / 25))) {
      await slider.fill(String(i));
      const bad = await page.locator('p[aria-live]').first().evaluate((p) => {
        const node = p.firstChild as Text, text = node?.textContent ?? '', out: string[] = [];
        let n = 0;
        for (const m of text.matchAll(/\u2066([^\u2069]*)\u2069/g)) {
          const rect = (at: number) => { const r = document.createRange(); r.setStart(node, at); r.setEnd(node, at + 1); return r.getBoundingClientRect(); };
          const first = rect(m.index + 1), last = rect(m.index + m[1]!.length);
          if (Math.abs(first.top - last.top) > 4) continue; // به خط بعد شکسته شده
          n++;
          if (first.left >= last.left) out.push(m[1]!);
        }
        return { out, n };
      });
      expect(bad.out, `step ${i}`).toEqual([]);
      checked += bad.n;
    }
    expect(checked).toBeGreaterThan(3);
  });
}

test('کلید تقسیم، درخت و کد را عوض می‌کند', async ({ page }) => {
  await page.goto('/#/merge-sort');
  await page.locator('h1').waitFor();
  const tree = page.locator('.stage svg[role=img]').first();
  const slider = page.locator('input[type=range]').first();
  await slider.fill((await slider.getAttribute('max'))!);
  await expect(tree).toHaveAttribute('aria-label', /\[38\]/);
  await expect(page.getByText('mid = len(arr) // 2', { exact: false }).first()).toBeVisible();
  await page.getByLabel('مثل شکل: نیمه‌ی چپ بزرگ‌تر').check();
  await expect(page.locator('p[aria-live]').first()).toContainText('merge_sort(arr)');
  await slider.fill((await slider.getAttribute('max'))!);
  await expect(page.getByText('mid = (len(arr) + 1) // 2', { exact: false }).first()).toBeVisible();
});
