import { existsSync } from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

if (!process.env.CI && existsSync('.env.local')) {
  process.loadEnvFile('.env.local');
}

const accountVariables = ['SMOKE_TEST_EMAIL', 'SMOKE_TEST_PASSWORD'] as const;
const missing = accountVariables.filter((variable) => !process.env[variable]?.trim());
if (process.env.CI || missing.length === 0) {
  for (const variable of ['VITE_SUPABASE_URL', 'VITE_SUPABASE_PUBLISHABLE_KEY'] as const) {
    if (!process.env[variable]?.trim()) {
      throw new Error(`Обязательная переменная E2E не задана: ${variable}`);
    }
  }
}
if (missing.length && (process.env.CI || missing.length !== accountVariables.length)) {
  throw new Error(`Задайте переменные тестового аккаунта: ${missing.join(', ')}`);
}

const baseURL = new URL(process.env.SMOKE_BASE_URL || 'http://localhost:5173/cbt-diary/');
if (!baseURL.pathname.endsWith('/')) baseURL.pathname += '/';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  expect: { timeout: 10000 },
  use: {
    baseURL: baseURL.href,
    // These artifacts could retain credential fields or Supabase authorization headers.
    trace: 'off',
    screenshot: 'off',
    video: 'off',
    actionTimeout: 10000,
    navigationTimeout: 20000,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});
