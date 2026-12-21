import { expect, signUp, test } from './fixtures'
import { PASSWORD, newEmail } from './people'

test('a citizen registers, signs out and signs in again', async ({ page }) => {
  const email = newEmail('citizen')
  // The first visit starts with the welcome page; links to other pages lead to the sign-in.
  await page.goto('/')
  await expect(page).toHaveURL('/welcome')
  await expect(page.getByRole('list', { name: 'What happens to a report' })).toBeVisible()
  await page.getByRole('link', { name: 'Create Account' }).click()
  await page.getByRole('button', { name: 'Create Account' }).click()
  await expect(page.getByText('Please enter your full name')).toBeVisible()
  await expect(page.getByText('Please confirm your password')).toBeVisible()
  await expect(page.getByText('Please accept the terms and conditions')).toBeVisible()

  await page.getByLabel('Full Name').fill('Kofi Mensah')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Region (optional)').selectOption('Ashanti Region')
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD)
  await page.getByLabel('Confirm Password').fill('something else')
  await page.getByLabel(/I agree to the/).check()
  await page.getByRole('button', { name: 'Create Account' }).click()
  await expect(page.getByText('Passwords do not match')).toBeVisible()
  await page.getByLabel('Confirm Password').fill(PASSWORD)
  await page.getByRole('button', { name: 'Create Account' }).click()

  await expect(page.getByRole('heading', { name: 'Welcome, Kofi' })).toBeVisible()
  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(page.getByLabel('Region (optional)')).toHaveValue('Ashanti Region')
  await page.getByLabel('District (optional)').fill('Kumasi Metropolitan')
  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(page.getByRole('heading', { name: 'Make it yours' })).toBeVisible()
  // A reload continues at the same step, and the theme chosen here stays.
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Make it yours' })).toBeVisible()
  await page.getByRole('radio', { name: 'Dark' }).check()
  await page.getByRole('button', { name: 'Go to CivicLens' }).click()
  await expect(page.getByRole('heading', { name: 'Good day, Kofi' })).toBeVisible()

  await page.reload()
  await expect(page.getByRole('heading', { name: 'Good day, Kofi' })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

  await page.getByRole('button', { name: 'Account', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Sign Out' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Sign Out' }).click()
  await expect(page).toHaveURL('/login')
  await page.goto('/profile')
  await expect(page).toHaveURL('/login')

  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password', { exact: true }).fill('wrong password')
  await page.getByRole('button', { name: 'Sign In' }).click()
  await expect(page.getByRole('alert')).toBeVisible()
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD)
  await page.getByRole('button', { name: 'Sign In' }).click()
  // Back to the page that asked for the login.
  await expect(page).toHaveURL('/profile')
})

test('an e-mail can only be used once', async ({ page, browser }) => {
  const context = await browser.newContext()
  const { email } = await signUp(await context.newPage())
  await context.close()
  await page.goto('/register')
  await page.getByLabel('Full Name').fill('Someone Else')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD)
  await page.getByLabel('Confirm Password').fill(PASSWORD)
  await page.getByLabel(/I agree to the/).check()
  await page.getByRole('button', { name: 'Create Account' }).click()
  await expect(page.getByRole('alert')).toBeVisible()
  await expect(page).toHaveURL('/register')
})

test('every official can register and waits for approval', async ({ page }) => {
  const common = async () => {
    await page.getByLabel('Full Name').fill('Yaa Asantewaa')
    await page.getByLabel(/^Official Email/).fill(newEmail('official'))
    await page.getByLabel(/Phone Number/).fill('+233 24 000 0000')
    await page.getByLabel('Password', { exact: true }).fill(PASSWORD)
    await page.getByLabel('Confirm Password').fill(PASSWORD)
    await page.getByRole('checkbox').check()
  }
  const finish = async (button: string) => {
    await page.getByRole('button', { name: button }).click()
    await page.getByRole('button', { name: 'Skip introduction' }).click()
    await expect(page.getByText(/is waiting for approval/)).toBeVisible()
    await page.context().clearCookies()
  }
  await page.goto('/login')
  await page.getByRole('link', { name: 'MP', exact: true }).click()
  await page.getByLabel('Region *').selectOption('Ashanti Region')
  await page.getByLabel('Constituency *').selectOption('Bantama')
  await expect(page.getByText('Registering as MP for:')).toBeVisible()
  await common()
  await finish('Register as MP')

  await page.goto('/regional-minister-register')
  await page.getByLabel('Region *').selectOption('Volta Region')
  await common()
  await finish('Register as Regional Minister')

  await page.goto('/cabinet-minister-register')
  await page.getByLabel('Ministry *').selectOption({ index: 1 })
  await expect(page.getByText('Issue Categories You Can View:')).toBeVisible()
  await common()
  await finish('Register as Cabinet Minister')

  await page.goto('/local-assembly-register')
  await page.getByLabel('Role *').selectOption('Assembly Member')
  await page.getByLabel(/District/).fill('Kumasi Metropolitan')
  await common()
  await finish('Register as Assembly Official')
})

test('asking for a password reset does not reveal whether the account exists', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: 'Forgot Password?' }).click()
  const dialog = page.getByRole('dialog', { name: 'Reset Password' })
  await dialog.getByLabel('Email').fill('nobody@example.com')
  await dialog.getByRole('button', { name: 'Send' }).click()
  await expect(page.getByText(/password reset link was sent/)).toBeVisible()
})

test('a session that ended on the server leads back to the login', async ({ page }) => {
  const person = await signUp(page)
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /Good day/ })).toBeVisible()
  await page.context().clearCookies()
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Community', exact: true }).click()
  await expect(page).toHaveURL('/login')
  await expect(page.getByText('Your session has ended')).toBeVisible()
  await page.getByLabel('Email').fill(person.email)
  await page.getByLabel('Password', { exact: true }).fill(person.password)
  await page.getByRole('button', { name: 'Sign In' }).click()
  await expect(page).toHaveURL('/community')
})
