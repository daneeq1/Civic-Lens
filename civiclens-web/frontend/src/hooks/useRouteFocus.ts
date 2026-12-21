import { useEffect } from 'react'
import { useLocation } from 'react-router'

/** Moves the focus to the heading of a newly opened page, so that screen readers announce it. */
export function useRouteFocus(): void {
  const { pathname, key } = useLocation()
  useEffect(() => {
    // The first page of a visit is announced by the browser itself.
    if (key === 'default') return
    const target = document.querySelector<HTMLElement>('main h1, h1') ?? document.getElementById('content')
    if (!target) return
    target.tabIndex = -1
    target.focus({ preventScroll: true })
    // Only another page counts, not a changed filter on the same one.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])
}
