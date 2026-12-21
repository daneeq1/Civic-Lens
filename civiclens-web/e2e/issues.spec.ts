import { expect, otherPage, reportIssue, signUp, test } from './fixtures'
import sharp from 'sharp'

const photo = () => sharp({ create: { width: 2400, height: 1600, channels: 3, background: '#795548' } }).jpeg().toBuffer()

test('reports an issue with photo and location, then follows, changes and withdraws it', async ({ page }) => {
  await signUp(page)
  await page.goto('/')
  await page.getByRole('navigation', { name: 'Quick actions' }).getByRole('link', { name: /Submit Report/ }).click()
  await page.getByRole('link', { name: /Local issue/ }).click()
  // The position comes from the browser.
  await expect(page.getByText('6.68850, -1.62440')).toBeVisible()
  await page.getByRole('button', { name: 'Submit Report' }).click()
  await expect(page.getByText('Please select a constituency')).toBeVisible()
  await expect(page.getByText('Please select a category')).toBeVisible()
  await expect(page.getByText('Please enter a title')).toBeVisible()

  await expect(page.getByLabel('Region *')).toHaveValue('Ashanti Region')
  await page.getByLabel('Constituency *').selectOption('Bantama')
  await page.getByLabel('Category *').selectOption('Roads')
  const officials = page.getByRole('region', { name: 'Responsible Officials' })
  await expect(officials.getByText('Bantama Constituency')).toBeVisible()
  await expect(officials.getByText('Office of the MCE/DCE, Bantama MMDA')).toBeVisible()
  const title = `Broken bridge ${Date.now()}`
  await page.getByLabel('Issue Title *').fill(title)
  await page.getByLabel('Description *').fill('The bridge railing collapsed, this is dangerous for children.')
  await page.getByLabel('Choose photos').setInputFiles({ name: 'bridge.jpg', mimeType: 'image/jpeg', buffer: await photo() })
  await expect(page.getByAltText('Chosen photo 1')).toBeVisible()
  await page.getByRole('button', { name: 'Submit Report' }).click()

  await expect(page.getByText('Issue reported successfully!')).toBeVisible()
  await expect(page.getByRole('heading', { name: title })).toBeVisible()
  await expect(page.getByText('Critical priority')).toBeVisible()
  const image = page.getByRole('img', { name: /Photo 1 of 1/ })
  await expect(image).toBeVisible()
  expect(await image.evaluate((i: HTMLImageElement) => [i.naturalWidth, i.naturalHeight])).toEqual([1620, 1080])

  await page.getByRole('button', { name: /Upvote/ }).click()
  await expect(page.getByRole('button', { name: /1 upvotes/ })).toHaveAttribute('aria-pressed', 'true')
  await page.getByLabel('Your comment').fill('I will add more photos tomorrow.')
  await page.getByRole('button', { name: 'Comment', exact: true }).click()
  await expect(page.getByRole('heading', { name: '1 Comment' })).toBeVisible()
  await page.getByRole('button', { name: 'Edit comment' }).click()
  await page.getByLabel('Edit comment').fill('I added the photos.')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByText('I added the photos.')).toBeVisible()

  await page.goto('/issues')
  await page.getByRole('searchbox', { name: 'Search issues' }).fill(title)
  await expect(page).toHaveURL(/q=Broken/)
  await expect(page.getByRole('link', { name: title })).toBeVisible()
  await page.getByRole('button', { name: 'Resolved' }).click()
  await expect(page.getByText('No issues found')).toBeVisible()
  await page.getByRole('button', { name: 'Submitted' }).click()
  await page.getByRole('link', { name: title }).click()

  await page.getByRole('button', { name: 'Delete report' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click()
  await expect(page.getByText('The report was deleted')).toBeVisible()
  await page.goto('/issues')
  await expect(page.getByText('No issues reported yet')).toBeVisible()
})

test('hides the name of an anonymous reporter from others', async ({ page, browser }) => {
  const reporter = await otherPage(browser)
  await signUp(reporter, 'Secret Person')
  const issue = await reportIssue(reporter, { isAnonymous: 'true', title: 'Illegal dumping at night' })
  await signUp(page)
  await page.goto(`/issues/${issue.id}`)
  await expect(page.getByRole('heading', { name: issue.title })).toBeVisible()
  await expect(page.getByText('Secret Person')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Delete report' })).toHaveCount(0)
  await expect(page.getByText('Manage Issue')).toHaveCount(0)
  await reporter.context().close()
})

test('works without location permission: coordinates can be typed', async ({ page, context }) => {
  await context.clearPermissions()
  await signUp(page)
  await page.goto('/report/local')
  // Chromium refuses at once; Firefox leaves the question open. Neither may stand in the way.
  await expect(page.getByText(/Location access is blocked|Getting your location/)).toBeVisible()
  await page.getByText('Enter coordinates instead').click()
  await page.getByLabel('Latitude').fill('6.7')
  await page.getByLabel('Longitude').fill('-1.6')
  await expect(page.getByText('6.70000, -1.60000')).toBeVisible()
})

test('shows issues on the map and opens them', async ({ page, browserName }) => {
  await signUp(page)
  // Far away from the other reports, and one place per browser, since all browsers share the database.
  const longitude = { chromium: '-2.5', firefox: '-1.9', webkit: '-1.3' }[browserName]
  const issue = await reportIssue(page, { category: 'utilities', title: `Power line down, seen in ${browserName}`, region: 'Upper West Region', constituency: 'Wa Central', latitude: '10.06', longitude })
  await page.goto('/map')
  await page.getByRole('button', { name: 'Utilities' }).click()
  await page.getByRole('button', { name: issue.title }).click()
  await page.getByRole('link', { name: 'View details' }).click()
  await expect(page).toHaveURL(`/issues/${issue.id}`)
})

test('an unknown issue says so', async ({ page }) => {
  await signUp(page)
  await page.goto('/issues/00000000-0000-4000-8000-000000000000')
  await expect(page.getByText('Issue not found')).toBeVisible()
  await page.goto('/no-such-page')
  await expect(page.getByText('Page not found')).toBeVisible()
})
