import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: './e2e',
  globalTeardown: './e2e/teardown.ts',
  timeout: 30000,
  use: { baseURL: 'http://127.0.0.1:8081', trace: 'retain-on-failure' },
  webServer: {
    command: 'node scripts/preview-server.mjs',
    url: 'http://127.0.0.1:8081',
    reuseExistingServer: false,
    timeout: 15000,
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 1000 } },
    },
    { name: 'phone', use: { ...devices['iPhone 13'], defaultBrowserType: 'chromium' } },
  ],
});
