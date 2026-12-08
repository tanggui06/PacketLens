import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/matrix',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:5173',
    trace: 'on-first-retry',
    locale: 'zh-CN',
  },
  projects: [
    {
      name: 'chrome',
      use: { ...devices['Desktop Chrome'], channel: 'chrome', locale: 'zh-CN' },
    },
    {
      name: 'edge',
      use: { ...devices['Desktop Chrome'], channel: 'msedge', locale: 'zh-CN' },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'], locale: 'zh-CN' },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'], locale: 'zh-CN' },
    },
  ],
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1',
    url: 'http://127.0.0.1:5173',
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});
