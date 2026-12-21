import { defineConfig, devices } from '@playwright/test';

/* UI tests (the-internet) live in tests/ui/, API tests (DummyJSON) in tests/api/. */
const UI_TESTS = /tests[\\/]ui[\\/]/;
const API_TESTS = /tests[\\/]api[\\/]/;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    trace: 'on-first-retry',
  },

  projects: [
    /* DummyJSON API tests: no browser, run once rather than once per browser. */
    {
      name: 'api',
      testMatch: API_TESTS,
      use: {
        baseURL: 'https://dummyjson.com',
        extraHTTPHeaders: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
      },
    },

    {
      name: 'chromium',
      testMatch: UI_TESTS,
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'https://the-internet.herokuapp.com',
      },
    },

    {
      name: 'webkit',
      testMatch: UI_TESTS,
      use: {
        ...devices['Desktop Safari'],
        baseURL: 'https://the-internet.herokuapp.com',
      },
    },
  ],
});
