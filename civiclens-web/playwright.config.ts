import { userInfo } from 'node:os'
import { defineConfig, devices } from '@playwright/test'

const PORT = 4100
const baseURL = `http://localhost:${PORT}`
/** Emptied before every run, so the name must end in "_test". */
const DATABASE_URL =
  process.env.E2E_DATABASE_URL ?? `postgresql://${encodeURIComponent(userInfo().username)}@localhost:5432/civiclens_e2e_test`

/** Runs the real build: run "npm run build" first. Browsers other than Chromium: E2E_BROWSERS=all. */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  workers: 3,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    trace: 'retain-on-failure',
    geolocation: { latitude: 6.6885, longitude: -1.6244 },
    permissions: ['geolocation'],
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    ...(process.env.E2E_BROWSERS === 'all'
      ? [
          { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
          { name: 'webkit', use: { ...devices['Desktop Safari'] } },
        ]
      : []),
  ],
  webServer: {
    command: 'npx tsx ../e2e/prepare.ts && node dist/server.js',
    cwd: 'backend',
    url: `${baseURL}/api/v1/health/ready`,
    reuseExistingServer: false,
    env: {
      NODE_ENV: 'development',
      HOST: '127.0.0.1',
      PORT: String(PORT),
      APP_URL: baseURL,
      DATABASE_URL,
      COOKIE_SECURE: 'false',
      ENCRYPTION_KEY: 'e2e'.padEnd(64, '0').replace(/[^0-9a-f]/g, 'a'),
      UPLOAD_DIR: '../test-results/uploads',
      EVIDENCE_DIR: '../test-results/evidence',
      FRONTEND_DIR: '../frontend/dist',
      LOG_LEVEL: 'warn',
      RATE_LIMIT_API: '100000',
      RATE_LIMIT_AUTH: '10000',
      RATE_LIMIT_WRITE: '100000',
    },
  },
})
