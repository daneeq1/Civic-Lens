import { adminPage, call, expect, otherPage, signUp, test } from './fixtures'

const PHOTO = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+P+/HgAFhAJ/wlseKgAAAABJRU5ErkJggg==', 'base64')
const STORY = 'Two men on a motorbike snatched my phone at the Kaneshie lorry station bus stop.'

test('a confidential police report reaches only approved officers, without the reporter’s name', async ({ page: reporter, browser }) => {
  // Signing up also signs in.
  await signUp(reporter, 'Abena Konadu')
  await reporter.goto('/')

  // Steps 2 to 9: Submit Report, choose the agency, fill in, review, receive a tracking number.
  await reporter.getByRole('link', { name: /Submit Report/ }).click()
  await reporter.getByRole('link', { name: /Ghana Police Service/ }).click()
  await expect(reporter.getByRole('link', { name: /Call 191/ })).toHaveAttribute('href', 'tel:191')
  await reporter.getByLabel('Category *').selectOption({ label: 'Theft and robbery' })
  await reporter.getByLabel('What happened? *').fill(STORY)
  await reporter.getByLabel('When did it happen? *').fill('2026-06-14T18:30')
  await reporter.getByLabel('Add evidence files').setInputFiles({ name: 'scene.png', mimeType: 'image/png', buffer: PHOTO })
  await expect(reporter.getByText('scene.png')).toBeVisible()
  await reporter.getByRole('checkbox', { name: /specific incident/ }).check()
  await reporter.getByRole('button', { name: 'Review report' }).click()
  const review = reporter.getByRole('region', { name: 'Review your report' })
  await expect(review.getByText('Anonymous: hidden from officers')).toBeVisible()
  await review.getByRole('button', { name: 'Submit report' }).click()
  const code = (await reporter.getByText(/^POL-\d{4}-\d{6}$/).textContent())!

  // An officer who has not been approved reads nothing.
  const officer = await otherPage(browser)
  await signUp(officer, 'Inspector Kwame Badu', {
    role: 'police_officer', serviceNumber: 'GPS/7710', rank: 'Inspector', region: 'Greater Accra', password: 'e2e-password-1',
  })
  expect((await call(officer, 'GET', '/agency-reports')).status).toBe(403)
  const { data: me } = await call<{ id: string }>(officer, 'GET', '/me')
  const admin = await adminPage(browser)
  expect((await call(admin, 'PATCH', `/admin/users/${me.id}`, { officialApproved: true })).status).toBe(200)
  await admin.context().close()

  // The approved officer handles the report and never sees who sent it.
  await officer.goto('/')
  await officer.getByRole('link', { name: /Agency reports/ }).click()
  await officer.getByRole('searchbox', { name: 'Find by tracking number' }).fill(code)
  await officer.getByRole('link', { name: new RegExp(code) }).click()
  await expect(officer.getByText(STORY)).toBeVisible()
  await expect(officer.getByText('Anonymous reporter', { exact: true })).toBeVisible()
  await expect(officer.getByText('Abena Konadu')).toHaveCount(0)
  const photo = officer.getByRole('img', { name: 'Evidence photo 1' })
  await expect(photo).toBeVisible()
  expect(await photo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
  await officer.getByLabel('New status').selectOption({ label: 'Under review' })
  await officer.getByLabel('Note to the reporter').fill('Passed to the Kaneshie district CID.')
  await officer.getByRole('button', { name: 'Update status' }).click()
  await expect(officer.getByText('Status updated')).toBeVisible()
  await officer.getByLabel('Your message').fill('Did you see the registration number of the motorbike?')
  await officer.getByRole('button', { name: 'Send message' }).click()
  await expect(officer.getByText('Did you see the registration number')).toBeVisible()

  // Step 10: the reporter follows the report.
  await reporter.goto('/confidential-reports')
  await reporter.getByRole('link', { name: new RegExp(code) }).click()
  await expect(reporter.getByText('Under review').first()).toBeVisible()
  await expect(reporter.getByText('Passed to the Kaneshie district CID.')).toBeVisible()
  await expect(reporter.getByText('Ghana Police Service', { exact: true })).toBeVisible()
  await expect(reporter.getByText('Inspector Kwame Badu')).toHaveCount(0)

  // The report is not public.
  const stranger = await otherPage(browser)
  await signUp(stranger, 'Yaw Mensah')
  const url = reporter.url().replace(/^https?:\/\/[^/]+/, '')
  await stranger.goto(url)
  await expect(stranger.getByText(STORY)).toHaveCount(0)
  expect((await call(stranger, 'GET', `/agency-reports/${url.split('/').pop()}`)).status).toBe(404)
})
