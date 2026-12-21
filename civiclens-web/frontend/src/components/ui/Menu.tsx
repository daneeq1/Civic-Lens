import { useEffect, useId, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'

interface MenuProps {
  label: string
  trigger: ReactNode
  triggerClass: string
  /** Links and buttons with role="menuitem", which close the menu, or "menuitemradio", which leave it open. */
  children: ReactNode
}
const STEP: Record<string, number> = { ArrowDown: 1, ArrowUp: -1 }

/** A button that opens a list of actions. Arrow keys move, Escape closes and returns to the button. */
export function Menu({ label, trigger, triggerClass, children }: MenuProps) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const id = useId()
  const items = () => [...(root.current?.querySelectorAll<HTMLElement>('[role=menuitem], [role=menuitemradio]') ?? [])]
  useEffect(() => {
    if (!open) return
    root.current?.querySelector<HTMLElement>('[role=menuitem], [role=menuitemradio]')?.focus()
    const outside = (event: Event) => !root.current?.contains(event.target as Node) && setOpen(false)
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])
  // Back to the button, so that a dialog opened by a choice returns there as well.
  const close = () => {
    setOpen(false)
    button.current?.focus()
  }
  const chosen = (event: MouseEvent) => (event.target as Element).closest('[role=menuitem]') && close()
  const keys = (event: KeyboardEvent) => {
    if (!open) return
    if (event.key === 'Escape') close()
    else if (event.key === 'Tab') setOpen(false)
    const step = STEP[event.key]
    if (step === undefined) return
    event.preventDefault()
    const all = items()
    all.at((all.indexOf(document.activeElement as HTMLElement) + step) % all.length)?.focus()
  }
  return (
    <div ref={root} className="relative" onKeyDown={keys}>
      <button ref={button} type="button" aria-label={label} aria-haspopup="menu" aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => setOpen(!open)} className={triggerClass}>
        {trigger}
      </button>
      {open && (
        <div id={id} role="menu" onClick={chosen} aria-label={label} className="animate-drop border-line bg-raised shadow-float absolute top-full right-0 z-50 mt-2 w-72 max-w-[calc(100vw-2rem)] origin-top-right rounded-card border p-1.5">
          {children}
        </div>
      )}
    </div>
  )
}
export const menuItem = 'hover:bg-hover focus-visible:bg-hover flex min-h-10 w-full items-center gap-3 rounded-control px-3 text-left text-small font-medium focus-visible:-outline-offset-2'
