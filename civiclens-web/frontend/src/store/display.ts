import { create } from 'zustand'
import { matchSystemBars } from '@/services/native'
import { readStored, writeStored } from './storage'

/** public/theme.js reads the same entry before the first paint. */
const KEY = 'civiclens.display'
export const THEMES = ['system', 'light', 'dark'] as const
export const DENSITIES = ['comfortable', 'compact'] as const
export type Theme = (typeof THEMES)[number]
export type Density = (typeof DENSITIES)[number]

export interface Display {
  theme: Theme
  density: Density
  /** The narrow sidebar that shows only icons. */
  narrowSidebar: boolean
  /** Whether somebody has already got past the welcome page in this browser. */
  welcomed: boolean
}

const oneOf = <T extends string>(options: readonly T[], value: unknown, fallback: T) => options.find((o) => o === value) ?? fallback

export function readDisplay(): Display {
  const saved = readStored(KEY)
  return {
    theme: oneOf(THEMES, saved.theme, 'system'),
    density: oneOf(DENSITIES, saved.density, 'comfortable'),
    narrowSidebar: saved.narrowSidebar === true,
    welcomed: saved.welcomed === true,
  }
}

const systemIsDark = () => matchMedia('(prefers-color-scheme: dark)').matches

function apply({ theme, density }: Display): void {
  const { dataset } = document.documentElement
  const dark = theme === 'dark' || (theme === 'system' && systemIsDark())
  dataset.theme = dark ? 'dark' : 'light'
  dataset.density = density
  // The status bar is only a matter of looks: a failure there must not stop the theme from changing.
  matchSystemBars(dark).catch(() => undefined)
}

interface DisplayStore extends Display {
  change: (changes: Partial<Display>) => void
}

export const useDisplay = create<DisplayStore>((set, get) => ({
  ...readDisplay(),
  change: (changes) => {
    set(changes)
    const { theme, density, narrowSidebar, welcomed } = get()
    const display = { theme, density, narrowSidebar, welcomed }
    writeStored(KEY, display)
    apply(display)
  },
}))

/** With "system", the page follows when the computer switches in the evening. */
export function followSystemTheme(): void {
  apply(useDisplay.getState())
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => apply(useDisplay.getState()))
}
