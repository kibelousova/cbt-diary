import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright Test configuration for CBT Diary E2E smoke tests.
 *
 * Environment variables (optional, with defaults):
 *   SMOKE_BASE_URL       — deployed app URL (default: http://localhost:5173)
 *   SMOKE_TEST_EMAIL     — mock login email (default: test@cpt.diary)
 *   SMOKE_TEST_PASSWORD  — mock login password (default: test123)
 */
export default defineConfig({
  testDir: './tests/e2e',
  /* Run tests in files in parallel */
  fullyParallel: false,
  /* Fail the build on CI if you accidentally left test only in a specific file */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 1 : 0,
  /* Opt out of parallel tests on CI; these are E2E smoke tests */
  workers: process.env.CI ? 1 : 1,
  /* Reporter to use */
  reporter: 'html',
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Collect trace when retrying the failed test. */
    trace: 'on-first-retry',
    /* Screenshot on test failure */
    screenshot: 'only-on-failure',
    /* Video on test failure */
    video: 'retain-on-failure',
    /* Network idle + load for reliable page loads on deployed site */
    actionTimeout: 8000,
    navigationTimeout: 20000,
  },

  /* Configure projects */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  /* Server setup — only for local testing; for deployed site this is not needed */
  // webServer: { ... }
});
