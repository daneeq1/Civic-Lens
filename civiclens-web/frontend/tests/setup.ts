import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'
import { queryClient } from '@/app/queryClient'
import { readDisplay, useDisplay } from '@/store/display'
import { useSessionEnd } from '@/store/sessionEnd'
import { useToasts } from '@/store/toasts'

// jsdom has no dialogs and no layout.
HTMLDialogElement.prototype.showModal = function () {
  this.open = true
}
HTMLDialogElement.prototype.close = function () {
  this.open = false
}
window.scrollTo = () => undefined
Element.prototype.scrollIntoView = () => undefined
/** A phone in a bright room, unless a test says otherwise (see "media" in helpers.tsx). */
window.matchMedia = (query) => Object.assign(new EventTarget(), { matches: false, media: query }) as unknown as MediaQueryList

afterEach(() => {
  cleanup()
  queryClient.clear()
  useToasts.setState({ toasts: [] })
  localStorage.clear()
  useDisplay.setState(readDisplay())
  useSessionEnd.setState({ reason: null })
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})
