import { defineConfig } from '@playwright/test';

const baseURL = process.env.FLOWER_ROAD_TEST_URL || 'http://localhost:3000';

export default defineConfig({
  testDir: './tests',
  workers: 1,
  timeout: 45_000,
  expect: { timeout: 12_000 },
  use: {
    baseURL,
    channel: 'chrome',
    viewport: { width: 1440, height: 900 },
  },
  webServer: process.env.FLOWER_ROAD_TEST_URL ? undefined : {
    command: 'npm run dev -- --hostname localhost --port 3000',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
});
