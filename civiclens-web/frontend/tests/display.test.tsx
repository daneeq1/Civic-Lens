import { readFileSync } from 'node:fs'
import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AppearancePage } from '@/features/settings/AppearancePage'
import { followSystemTheme, readDisplay, useDisplay } from '@/store/display'
import { media, show } from './helpers'

const KEY = 'civiclens.display'
const root = document.documentElement.dataset
const beforePaint = () => {
  // The file runs as a plain script in the browser, so it has nothing to import.
  new Function(readFileSync('public/theme.js', 'utf8'))()
}

beforeEach(() => {
  delete root.theme
  delete root.density
})

describe('theme and density', () => {
  it('follow the choice and are remembered', async () => {
    show(<AppearancePage />)
    await userEvent.click(screen.getByRole('radio', { name: /^Dark/ }))
    await userEvent.click(screen.getByRole('radio', { name: /^Compact/ }))
    expect(root).toMatchObject({ theme: 'dark', density: 'compact' })
    expect(readDisplay()).toMatchObject({ theme: 'dark', density: 'compact' })
  })
  it('ignore a broken or invented entry', () => {
    localStorage.setItem(KEY, '{"theme":"pink","density":7,"narrowSidebar":"yes"}')
    expect(readDisplay()).toEqual({ theme: 'system', density: 'comfortable', narrowSidebar: false, welcomed: false })
    localStorage.setItem(KEY, 'not json')
    expect(readDisplay().theme).toBe('system')
  })
  it('still work when the browser refuses to store anything', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    useDisplay.getState().change({ theme: 'dark' })
    expect(root.theme).toBe('dark')
  })
  it('switch with the device only while "System" is chosen', () => {
    const list = Object.assign(new EventTarget(), { matches: false })
    vi.spyOn(window, 'matchMedia').mockReturnValue(list as unknown as MediaQueryList)
    followSystemTheme()
    list.matches = true
    fireEvent(list as unknown as Window, new Event('change'))
    expect(root.theme).toBe('dark')
    useDisplay.getState().change({ theme: 'light' })
    fireEvent(list as unknown as Window, new Event('change'))
    expect(root.theme).toBe('light')
  })
})

/** public/theme.js and store/display.ts read the same entry and must agree. */
it.each([
  [undefined, false, 'light'], [undefined, true, 'dark'], ['{"theme":"light"}', true, 'light'], ['{"theme":"dark","density":"compact"}', false, 'dark'],
  ['broken', false, 'light'], ['null', true, 'dark'],
])('the theme before the first paint, stored %s, dark device %s: %s', (stored, dark, theme) => {
  if (stored) localStorage.setItem(KEY, stored)
  if (dark) media('prefers-color-scheme: dark')
  beforePaint()
  expect(root.theme).toBe(theme)
  useDisplay.setState(readDisplay())
  const before = { ...root }
  useDisplay.getState().change({})
  expect({ ...root }).toEqual(before)
})
