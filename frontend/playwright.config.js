import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 60000,
  retries: 1,
  use: {
    baseURL: 'http://localhost:3003',
    headless: true,
    launchOptions: {
      executablePath: 'C:\\Users\\vivek\\AppData\\Local\\ms-playwright\\chromium-1217\\chrome-win64\\chrome.exe',
    },
  },
  reporter: 'line',
});
