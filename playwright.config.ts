import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4322/Personal-Portfolio/';
export default defineConfig({
  testDir: 'tests',
  workers: 2,
  timeout: 45000,
  use: {
    baseURL,
    channel: process.env.PW_CHANNEL || 'chrome',
    reducedMotion: 'reduce',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4322',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
});
