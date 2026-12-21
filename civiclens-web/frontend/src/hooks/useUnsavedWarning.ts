import { useEffect } from 'react'
import { useBlocker, type Blocker } from 'react-router'

/** Asks before a half-filled form is left, inside the site and when the tab is closed. Render <LeaveDialog> with the result. */
export function useUnsavedWarning(dirty: boolean): Blocker {
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && currentLocation.pathname !== nextLocation.pathname)
  useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])
  return blocker
}
