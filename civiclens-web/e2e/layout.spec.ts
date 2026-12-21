import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { call, expect, reportIssue, signUp, test } from './fixtures'
import { ADMIN } from './people'

const WIDTHS = [320, 375, 768, 1024, 1440, 1920]
const CHECKED_FOR_ACCESS = [375, 1440]
type Theme = 'light' | 'dark'
const GUEST = [
  '/welcome', '/login', '/register', '/mp-register', '/regional-minister-register', '/cabinet-minister-register', '/local-assembly-register',
  '/police-officer-register', '/immigration-officer-register',
  '/reset-password', '/open-data', '/help', '/terms', '/privacy-policy',
]
const CITIZEN = [
  '/', '/issues', '/issues?scope=all', '/report', '/report/local', '/report/police', '/report/immigration', '/confidential-reports', '/map', '/community', '/forums', '/civic', '/civic?tab=learn', '/civic?tab=challenges',
  '/civic?tab=leaderboard', '/civic/learn/mod_local_gov', '/services', '/services?tab=track', '/services?tab=services', '/notifications',
  '/profile', '/onboarding', '/settings', '/settings/account', '/settings/appearance', '/settings/notifications', '/settings/security', '/settings/about', '/privacy', '/activity', '/verification', '/no-such-page',
]
const ADMINISTRATOR = ['/', '/admin', '/admin/users', '/admin/verifications', '/admin/requests', '/admin/audit', '/admin/agency-places', '/agency-reports', '/analytics?period=year']

/** With SCREENSHOTS=<directory>, also saves a picture of every page for a person to look at. */
async function inspect(page: Page, path: string, name: string, theme: Theme): Promise<string[]> {
  const found: string[] = []
  await page.goto(path)
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 })
    await expect(page.getByRole('status', { name: 'Loading' })).toHaveCount(0)
    await expect(page.getByText('Loading...')).toHaveCount(0)
    await page.waitForLoadState('networkidle')
    const tooWide = await page.evaluate(() => {
      const limit = document.documentElement.clientWidth
      if (document.documentElement.scrollWidth <= limit) return null
      const scrolls = (e: Element | null): boolean => e !== null && (['auto', 'scroll', 'hidden'].includes(getComputedStyle(e).overflowX) || scrolls(e.parentElement))
      const outside = [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > limit + 1 && !scrolls(e.parentElement))
      return outside.slice(0, 4).map((e) => `${e.tagName}.${String(e.getAttribute('class'))} "${(e.textContent ?? '').slice(0, 30)}"`).join(' | ')
    })
    if (tooWide !== null) found.push(`${path} at ${width}px is too wide: ${tooWide}`)
    if (!CHECKED_FOR_ACCESS.includes(width)) continue
    if (process.env.SCREENSHOTS) await page.screenshot({ path: `${process.env.SCREENSHOTS}/${theme}/${name}-${width}.png`, fullPage: true })
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
    // Pins may overlap where issues lie close together. WCAG 2.5.8 allows that on maps; the list shows the same issues.
    for (const v of violations.filter((v) => !(v.id === 'target-size' && path === '/map'))) found.push(`${path} at ${width}px: ${v.id}: ${v.nodes.slice(0, 3).map((n) => `${n.target.join(' ')} (${n.any[0]?.message ?? ''})`).join(' | ')}`)
  }
  return found
}

async function inspectAll(page: Page, theme: Theme, role: string, paths: string[]) {
  // Dark pages are checked in the compact density as well, so that both are covered.
  await page.addInitScript((display) => localStorage.setItem('civiclens.display', display), JSON.stringify({ theme, density: theme === 'dark' ? 'compact' : 'comfortable' }))
  const found: string[] = []
  for (const path of paths) found.push(...(await inspect(page, path, `${role}${path.replace(/[^a-z0-9]+/gi, '-')}`, theme)))
  expect(found).toEqual([])
}

for (const theme of ['light', 'dark'] as const) test.describe(`every page fits all screen sizes and passes the WCAG 2.2 AA checks, ${theme}`, () => {
  test.setTimeout(360_000)
  test.use({ reducedMotion: 'reduce' })

  test('for guests', ({ page }) => inspectAll(page, theme, 'guest', GUEST))

  test('for citizens', async ({ page }) => {
    await signUp(page)
    const issue = await reportIssue(page, { title: 'Streetlights out along the hospital road' })
    await reportIssue(page, { category: 'sanitation', title: 'Overflowing refuse container at the lorry station' })
    await call(page, 'POST', `/issues/${issue.id}/vote`)
    await call(page, 'POST', `/issues/${issue.id}/comments`, { content: 'It has been dark here for three weeks.' })
    const topic = await call<{ id: string }>(page, 'POST', '/forums', { title: 'How can we improve waste collection?', category: 'Sanitation', body: 'Collection is irregular. What works in your area?', tags: ['waste'] })
    await call(page, 'POST', `/forums/${topic.data.id}/replies`, { content: 'We asked for a second collection day.' })
    const request = await call<{ id: string }>(page, 'POST', '/service-requests', { serviceCode: 'building_permit', description: 'Permit for a small kiosk in front of my house.' })
    await inspectAll(page, theme, 'citizen', [...CITIZEN, `/issues/${issue.id}`, `/forums/${topic.data.id}`, `/services?request=${request.data.id}`])
  })

  test('for administrators', async ({ page }) => {
    await call(page, 'POST', '/auth/login', { email: ADMIN.email, password: ADMIN.password })
    const issue = await reportIssue(page)
    await call(page, 'POST', `/issues/${issue.id}/agency-updates`, { agencyName: 'Works Department', status: 'in_progress', message: 'Material ordered.', completion: 0.4, contactPhone: '0302 000 000', estimatedCompletionDate: '2027-02-01' })
    await inspectAll(page, theme, 'admin', [...ADMINISTRATOR, `/issues/${issue.id}`])
  })
})

test('can be used with the keyboard alone', async ({ page }) => {
  await signUp(page)
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /Good day/ })).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#content')).toBeFocused()
  // A newly opened page is announced by moving to its heading.
  await page.getByRole('link', { name: /^Notifications/ }).first().focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { level: 1, name: 'Notifications' })).toBeFocused()
  await page.goto('/services')
  await page.getByRole('button', { name: 'New Request' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog', { name: 'New Service Request' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'New Request' })).toBeFocused()
})

test('the search box keeps the focus while results change', async ({ page }) => {
  await signUp(page)
  await reportIssue(page, { title: 'Broken footbridge over the stream' })
  await page.goto('/issues')
  const box = page.getByRole('searchbox', { name: 'Search issues' })
  await box.pressSequentially('foot')
  await expect(page).toHaveURL(/q=foot$/)
  await expect(box).toBeFocused()
  await page.keyboard.type('bridge')
  await expect(page).toHaveURL(/q=footbridge$/)
  await expect(page.getByRole('link', { name: 'Broken footbridge over the stream' })).toBeVisible()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.press('Delete')
  await expect(page).toHaveURL(/\/issues$/)
})

test('map tiles load under the default security policy', async ({ page }) => {
  await signUp(page)
  await page.goto('/map')
  await expect(page.locator('.leaflet-tile-loaded').first()).toBeVisible()
})

test('the search opens with the keyboard and leads to a page', async ({ page }) => {
  await signUp(page)
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /Good day/ })).toBeVisible()
  await page.keyboard.press('ControlOrMeta+k')
  await expect(page.getByRole('combobox')).toBeFocused()
  await page.keyboard.type('password')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/settings')
  await page.keyboard.press('ControlOrMeta+k')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('the menu on phones leads everywhere', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await signUp(page)
  await page.goto('/')
  await page.getByRole('button', { name: 'Open menu' }).click()
  await page.getByRole('dialog', { name: 'Menu' }).getByRole('link', { name: 'Settings' }).click()
  await page.getByRole('navigation', { name: 'Settings' }).getByRole('link', { name: 'Appearance' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Appearance' })).toBeFocused()
})

test('a dark device gets a dark page from the first paint, also on the launch screen', async ({ browser }) => {
  const context = await browser.newContext({ colorScheme: 'dark' })
  const page = await context.newPage()
  // Without the app itself, only the launch screen is left.
  await page.route('**/assets/*.js', (route) => route.abort())
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.getByRole('status', { name: 'Loading' })).toBeVisible()
  await context.close()
})
