import { defineConfig, devices } from '@playwright/test';

// In CI das vorinstallierte Google Chrome des Runners nutzen, lokal Playwright-Chromium.
const channel = process.env.CI ? 'chrome' : undefined;

export default defineConfig({
  testDir: 'e2e',
  timeout: 240_000,
  use: { baseURL: 'http://localhost:4173/', locale: 'de-DE', colorScheme: 'light' },
  webServer: { command: 'npm run preview -- --port 4173 --strictPort', url: 'http://localhost:4173/', reuseExistingServer: true },
  projects: [
    { name: 'mobile', use: { ...devices['Pixel 5'], channel } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 900 }, channel } },
  ],
});
