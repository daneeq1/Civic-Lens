import { execFileSync } from 'node:child_process'
import { rmSync } from 'node:fs'
import { TEST_DATABASE_URL } from './databaseUrl'

export default function setup() {
  const url = TEST_DATABASE_URL
  // The tests empty every table, so refuse anything that is not clearly a test database.
  if (!new URL(url).pathname.endsWith('_test')) throw new Error('The test database name must end in "_test"')
  execFileSync('npx', ['prisma', 'migrate', 'deploy'], { env: { ...process.env, DATABASE_URL: url }, stdio: 'pipe' })
  return () => {
    rmSync('.test-uploads', { recursive: true, force: true })
    rmSync('.test-evidence', { recursive: true, force: true })
  }
}
