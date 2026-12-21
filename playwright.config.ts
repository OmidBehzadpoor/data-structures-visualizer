import { defineConfig } from '@playwright/test';

/** تست‌های مرورگری: همین سایتِ بیلدشده را با Chromium باز می‌کنند. اجرا: npm run test:e2e */
export default defineConfig({
  testDir: 'e2e',
  testMatch: '**/*.e2e.ts', // پسوند جدا، تا vitest این فایل‌ها را برنمی‌دارد
  timeout: 120_000,
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    viewport: { width: 1280, height: 900 },
    acceptDownloads: true,
    launchOptions: { args: ['--autoplay-policy=no-user-gesture-required'] }, // شمردن صداها بدون نیاز به کلیک پیشین
  },
  webServer: {
    command: 'npx vite preview --port 4173 --host 127.0.0.1 --strictPort',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
