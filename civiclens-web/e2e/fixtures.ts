import { test as base, expect, type Browser, type BrowserContext, type Page } from '@playwright/test'
import { ADMIN, PASSWORD, newEmail } from './people'

const PIXEL = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+P+/HgAFhAJ/wlseKgAAAABJRU5ErkJggg==', 'base64')
const HEADERS = { 'X-Requested-With': 'CivicLens', Origin: 'http://localhost:4100' }

/** No test may depend on the public map servers. */
const stubTiles = (context: BrowserContext) =>
  context.route('https://tile.openstreetmap.org/**', (route) => route.fulfill({ contentType: 'image/png', body: PIXEL }))

export const test = base.extend<{ problems: string[] }>({
  context: async ({ context }, use) => {
    await stubTiles(context)
    await use(context)
  },
  /** Collects script errors and Content-Security-Policy violations, which fail the test. */
  problems: [
    async ({ page }, use) => {
      const problems: string[] = []
      watch(page, problems)
      await use(problems)
      expect(problems).toEqual([])
    },
    { auto: true },
  ],
})
export { expect }

export function watch(page: Page, problems: string[]): void {
  page.on('pageerror', (error) => problems.push(error.message))
  page.on('console', (message) => {
    // Expected refusals (401, 404 ...) are logged by the browser as failed resources.
    if (message.type() === 'error' && !message.text().startsWith('Failed to load resource')) problems.push(message.text())
  })
}

export async function call<T>(page: Page, method: string, path: string, data?: unknown): Promise<{ status: number; data: T }> {
  const response = await page.request.fetch(`/api/v1${path}`, { method, headers: HEADERS, ...(data !== undefined && { data }) })
  const body = (await response.json()) as { data: T }
  return { status: response.status(), data: body.data }
}

export interface Person {
  email: string
  password: string
  displayName: string
}
/** Registers through the API; the sign-up forms have their own tests. */
export async function signUp(page: Page, displayName = 'Ama Boateng', extra: Record<string, unknown> = {}): Promise<Person> {
  const person = { email: newEmail('person'), password: PASSWORD, displayName }
  const { status } = await call(page, 'POST', '/auth/register', {
    role: 'citizen', region: 'Ashanti Region', phoneNumber: '+233 20 000 0000', acceptedTerms: true, ...person, ...extra,
  })
  expect(status).toBe(201)
  return person
}

export async function signIn(page: Page, { email, password }: { email: string; password: string }): Promise<void> {
  await page.goto('/login')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Sign In' }).click()
  await expect(page.getByRole('heading', { name: /Good day/ })).toBeVisible()
}

/** A second person with their own browser session. */
export async function otherPage(browser: Browser): Promise<Page> {
  const context = await browser.newContext()
  await stubTiles(context)
  return context.newPage()
}
export async function adminPage(browser: Browser): Promise<Page> {
  const page = await otherPage(browser)
  expect((await call(page, 'POST', '/auth/login', { email: ADMIN.email, password: ADMIN.password })).status).toBe(200)
  return page
}

export const ISSUE = {
  category: 'roads',
  title: 'Deep pothole near the market',
  description: 'The pothole at the main entrance damages cars every day.',
  region: 'Ashanti Region',
  constituency: 'Bantama',
  latitude: '6.69',
  longitude: '-1.63',
  isAnonymous: 'false',
}
export async function reportIssue(page: Page, extra: Partial<typeof ISSUE> = {}): Promise<{ id: string; trackingCode: string; title: string }> {
  const response = await page.request.post('/api/v1/issues', { headers: HEADERS, multipart: { ...ISSUE, ...extra } })
  expect(response.status()).toBe(201)
  return ((await response.json()) as { data: { id: string; trackingCode: string; title: string } }).data
}
