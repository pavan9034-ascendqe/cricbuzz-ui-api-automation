import { defineConfig, devices } from '@playwright/test';
import { env } from './src/config/env';

if (!(env.mobileDevice in devices)) {
  throw new Error(`MOBILE_DEVICE "${env.mobileDevice}" is not a Playwright device name`);
}

export default defineConfig({
  testDir: './tests',
  timeout: env.testTimeout,
  expect: { timeout: env.expectTimeout },
  fullyParallel: true,
  forbidOnly: env.isCI,
  retries: env.isCI ? env.ciRetries : 0,
  workers: 1,
  reporter: env.isCI
    ? [['list'], ['html', { open: 'never' }], ['junit', { outputFile: 'test-results/junit.xml' }]]
    : [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: env.baseUrl,
    headless: env.headless,
    navigationTimeout: env.navigationTimeout,
    actionTimeout: env.expectTimeout,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'off',
    launchOptions: { executablePath: env.browserPath || undefined },
    proxy: env.proxy ? { server: env.proxy } : undefined,
  },

  projects: [
    { name: 'api', testDir: './tests/api', retries: 0, use: { trace: 'off' } },
    { name: 'e2e', testDir: './tests/e2e', retries: 0,
      use: { ...devices['Desktop Chrome'], trace: 'off' } },
    {
      name: 'chromium',
      testDir: './tests/ui',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'mobile',
      testDir: './tests/mobile',
      use: { ...devices[env.mobileDevice] },
    },
  ],
});
