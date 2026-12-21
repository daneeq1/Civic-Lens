import { vi } from 'vitest'

/** React reports caught errors on the console; here they are the point of the test. */
export const QUIET = () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined)
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
}
