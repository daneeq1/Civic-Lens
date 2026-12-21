import { useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

/** Names an icon beside it. The name itself must already be in the link or button for screen readers. */
export function Tooltip({ text, off = false, children }: { text: string; off?: boolean; children: ReactNode }) {
  const [place, setPlace] = useState<{ top: number; left: number } | null>(null)
  const show = (element: Element) => {
    const { top, height, right } = element.getBoundingClientRect()
    setPlace({ top: top + height / 2, left: right + 10 })
  }
  const hide = () => setPlace(null)
  if (off) return children
  return (
    <span className="block" onPointerEnter={(e) => show(e.currentTarget)} onPointerLeave={hide} onFocus={(e) => show(e.currentTarget)} onBlur={hide} onClick={hide}>
      {children}
      {place &&
        createPortal(
          <span aria-hidden style={place} className="animate-page bg-inverse text-on-inverse shadow-float pointer-events-none fixed z-[1500] -translate-y-1/2 rounded-md px-2.5 py-1.5 text-label font-semibold">
            {text}
          </span>,
          document.body,
        )}
    </span>
  )
}
