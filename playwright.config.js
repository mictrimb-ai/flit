import { defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'
if (existsSync('.env')) process.loadEnvFile()
const local =
  process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined)
export default defineConfig({
  testDir: 'tests/browser',
  timeout: 30000,
  workers: 3,
  fullyParallel: true,
  use: {
    browserName: 'chromium',
    launchOptions: { executablePath: local },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    acceptDownloads: true,
  },
  reporter: 'list',
})
