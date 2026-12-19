import { defineConfig, devices } from '@playwright/test'

const port = 4180

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL: `http://localhost:${port}`,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    // Touch projects run the demo and accessibility specs, where the touch targets and the mobile audit are.
    { name: 'mobile-chrome', use: { ...devices['Pixel 7'] }, testMatch: /(demo|a11y)\.spec\.ts/ },
    { name: 'mobile-safari', use: { ...devices['iPhone 14'] }, testMatch: /(demo|a11y)\.spec\.ts/ },
  ],
  webServer: {
    command: `bunx vite preview --port ${port} --strictPort`,
    port,
    reuseExistingServer: !process.env.CI,
  },
})
