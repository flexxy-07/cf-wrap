import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:42726'
export default defineConfig({
  testMatch: '**/*.spec.js',
  use: { baseURL, channel: 'chrome' },
  webServer: { command: 'npm run preview -- --host 127.0.0.1 --port 42726 --strictPort', url: baseURL }
})
