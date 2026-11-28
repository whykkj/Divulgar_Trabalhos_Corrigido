import { defineConfig, devices } from '@playwright/test'
import { urlTeste } from './tests/e2e/servidor.js'

export default defineConfig({
  testDir: './tests/e2e',
  outputDir: 'test-results/e2e',
  globalSetup: './tests/e2e/servidor.js',
  fullyParallel: true,
  workers: process.env.CI ? 1 : 2,
  forbidOnly: !!process.env.CI,
  reporter: [
    ['list'],
    ['json', { outputFile: 'test-results/playwright.json' }],
    ['html', { open: 'never' }],
  ],
  use: {
    baseURL: urlTeste,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        channel: process.env.PLAYWRIGHT_CHROMIUM_CHANNEL || undefined,
      },
    },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
  ],
})
