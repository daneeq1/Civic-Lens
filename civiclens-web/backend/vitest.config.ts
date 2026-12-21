import { defineConfig } from 'vitest/config'
import { TEST_DATABASE_URL } from './tests/databaseUrl.ts'


export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    globalSetup: ['tests/globalSetup.ts'],
    // All files share one database, so they take turns.
    fileParallelism: false,
    testTimeout: 20_000,
    hookTimeout: 30_000,
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: TEST_DATABASE_URL,
      APP_URL: 'http://localhost:5173',
      COOKIE_SECURE: 'false',
      ENCRYPTION_KEY: 'ab'.repeat(32),
      UPLOAD_DIR: '.test-uploads',
      EVIDENCE_DIR: '.test-evidence',
      LOG_LEVEL: 'silent',
      SMTP_URL: '',
      GEOCODER_URL: '',
      FRONTEND_DIR: '',
      PLATFORM_LAUNCH_DATE: '',
    },
    coverage: { include: ['src/**'], exclude: ['src/generated/**', 'src/server.ts'], reporter: ['text-summary', 'text'] },
  },
})
