import { adminPage, call, expect, otherPage, reportIssue, signUp, test } from './fixtures'

test('an MP is approved, then handles the issues of the own constituency only', async ({ page: mp, browser }) => {
  const citizen = await otherPage(browser)
  await signUp(citizen, 'Esi Owusu')
  const mine = await reportIssue(citizen, { title: 'School roof blown away' })
  const other = await reportIssue(citizen, { title: 'Blocked gutter in Volta', region: 'Volta Region', constituency: 'Ho Central', latitude: '6.6', longitude: '0.47' })

  const name = `Nana Official${Date.now()}`
  await signUp(mp, name, { role: 'mp', region: 'Ashanti Region', constituency: 'Bantama' })
  await mp.goto(`/issues/${mine.id}`)
  await expect(mp.getByRole('heading', { name: mine.title })).toBeVisible()
  await expect(mp.getByText('Manage Issue')).toHaveCount(0)
  expect((await call(mp, 'PATCH', `/issues/${mine.id}/status`, { status: 'resolved' })).status).toBe(403)

  const admin = await adminPage(browser)
  await admin.goto('/admin')
  await admin.getByRole('link', { name: /Officials waiting for approval/ }).click()
  await admin.getByRole('searchbox', { name: 'Search users' }).fill(name)
  await admin.getByRole('button', { name }).click()
  await admin.getByRole('button', { name: 'Approve' }).click()
  await expect(admin.getByText('Account updated')).toBeVisible()
  await admin.context().close()

  await mp.goto('/')
  await mp.getByRole('link', { name: /Member of Parliament.*Bantama/ }).click()
  await expect(mp.getByRole('heading', { level: 1, name: 'In My Area' })).toBeVisible()
  await mp.goto(`/issues/${mine.id}`)
  await mp.getByLabel('Status', { exact: true }).selectOption('In Progress')
  await mp.getByLabel('Assigned to').fill('Works team 2')
  await mp.getByRole('button', { name: 'Update Issue' }).click()
  await expect(mp.getByText('Issue updated')).toBeVisible()
  await mp.getByRole('button', { name: 'Add update' }).click()
  const dialog = mp.getByRole('dialog')
  await dialog.getByLabel('Agency *').fill('Kumasi Works Department')
  await dialog.getByLabel('Status *').selectOption('In Progress')
  await dialog.getByLabel('Completion', { exact: true }).selectOption('40%')
  await dialog.getByLabel('Message *').fill('New roofing sheets were ordered.')
  await dialog.getByRole('button', { name: 'Save' }).click()
  await expect(mp.getByText('New roofing sheets were ordered.')).toBeVisible()

  await mp.goto(`/issues/${other.id}`)
  await expect(mp.getByRole('heading', { name: other.title })).toBeVisible()
  await expect(mp.getByText('Manage Issue')).toHaveCount(0)
  expect((await call(mp, 'PATCH', `/issues/${other.id}/status`, { status: 'resolved' })).status).toBe(403)

  await citizen.goto('/')
  await citizen.getByRole('link', { name: /Notifications, \d+ unread/ }).click()
  await citizen.getByRole('link', { name: /in progress/i }).first().click()
  await expect(citizen.getByText('40%')).toBeVisible()
  await expect(citizen.getByText('Works team 2', { exact: true })).toBeVisible()
  await citizen.context().close()
})

test('citizens see no administration', async ({ page }) => {
  await signUp(page)
  for (const path of ['/admin', '/admin/users', '/admin/audit', '/admin/verifications', '/admin/requests', '/analytics']) {
    await page.goto(path)
    await expect(page.getByText("You don't have access to this page")).toBeVisible()
  }
  for (const path of ['/admin/users', '/admin/audit-logs', '/analytics', '/service-requests?scope=all']) {
    expect((await call(page, 'GET', path)).status).toBe(403)
  }
})

test('an administrator suspends and reactivates an account', async ({ page: citizen, browser }) => {
  const name = `Kwame Rude${Date.now()}`
  const person = await signUp(citizen, name)
  const admin = await adminPage(browser)
  await admin.goto(`/admin/users?q=${encodeURIComponent(name)}`)
  await admin.getByRole('button', { name }).click()
  await admin.getByRole('button', { name: 'Suspend account' }).click()
  await admin.getByRole('button', { name: 'Continue' }).click()
  await expect(admin.getByText('Suspended').last()).toBeVisible()
  await citizen.goto('/profile')
  await expect(citizen).toHaveURL('/login')
  const login = { email: person.email, password: person.password }
  expect((await call(citizen, 'POST', '/auth/login', login)).status).not.toBe(200)
  await admin.getByRole('button', { name }).click()
  await admin.getByRole('button', { name: 'Reactivate account' }).click()
  await expect(admin.getByRole('button', { name: 'Reactivate account' })).toHaveCount(0)
  expect((await call(citizen, 'POST', '/auth/login', login)).status).toBe(200)

  await admin.goto('/admin/audit')
  await admin.getByLabel('Event').selectOption('User suspended')
  await expect(admin.getByRole('table')).toContainText('User suspended')
  const file = admin.waitForEvent('download')
  await admin.getByRole('button', { name: 'Export CSV' }).click()
  expect((await file).suggestedFilename()).toMatch(/\.csv$/)
  await admin.context().close()
})

test('an administrator reads the figures and exports them', async ({ browser }) => {
  const admin = await adminPage(browser)
  await reportIssue(admin)
  await admin.goto('/analytics')
  await expect(admin.getByRole('heading', { name: 'Category Breakdown' })).toBeVisible()
  await admin.getByText('Show as table').click()
  await expect(admin.getByRole('columnheader', { name: 'Reported' })).toBeVisible()
  await admin.getByRole('button', { name: 'This Year' }).click()
  await expect(admin).toHaveURL(/period=year/)
  for (const [button, ending] of [['Excel workbook', 'xlsx'], ['CSV: summary', 'csv'], ['CSV: list', 'csv']] as const) {
    await admin.getByRole('button', { name: 'Export Report' }).click()
    const file = admin.waitForEvent('download')
    await admin.getByRole('button', { name: button }).click()
    expect((await file).suggestedFilename()).toMatch(new RegExp(`\\.${ending}$`))
  }
  await admin.context().close()
})
