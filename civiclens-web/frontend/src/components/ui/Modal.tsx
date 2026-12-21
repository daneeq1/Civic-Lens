import { X } from 'lucide-react'
import { useId, useLayoutEffect, useRef, type ReactNode } from 'react'
import type { Blocker } from 'react-router'
import { useToasts } from '@/store/toasts'
import { Button, IconButton } from './Button'

const LOOKS = {
  center: 'm-auto w-[min(34rem,calc(100vw-2rem))] max-h-[calc(100dvh-2rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] rounded-panel border border-line',
  wide: 'm-auto w-[min(56rem,calc(100vw-2rem))] max-h-[calc(100dvh-2rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] rounded-panel border border-line',
  /** Near the top, where the eyes are while typing. */
  search: 'mx-auto mt-[calc(10dvh+env(safe-area-inset-top))] mb-auto w-[min(40rem,calc(100vw-2rem))] max-h-[78dvh] rounded-card border border-line',
  /** From the side: the menu on phones. */
  drawer: 'm-0 h-dvh max-h-dvh w-[min(20rem,calc(100vw-3.5rem))] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)]',
} as const

/** The native dialog traps focus, closes with Escape and returns focus afterwards. It starts at the element with "data-autofocus". */
export function Dialog({ label, labelledBy, look = 'center', onClose, children }: { label?: string; labelledBy?: string; look?: keyof typeof LOOKS; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const pressedOutside = useRef(false)
  // A layout effect closes the dialog while it is still in the page; only then does focus go back.
  useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (!dialog.open) dialog.showModal()
    // By default the first button has the focus, which would be "Close".
    dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus()
    const closed = useToasts.getState().opened(dialog)
    return () => {
      closed()
      dialog.close()
    }
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={label}
      aria-labelledby={labelledBy}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      // Selecting text and letting go outside must not throw the form away.
      onMouseDown={(e) => {
        pressedOutside.current = e.target === e.currentTarget
      }}
      onClick={(e) => e.target === e.currentTarget && pressedOutside.current && onClose()}
      className={`text-ink bg-raised shadow-float p-0 ${look === 'drawer' ? 'animate-drawer' : 'animate-rise'} ${LOOKS[look]}`}
    >
      {children}
    </dialog>
  )
}

export function Modal({ title, onClose, wide = false, children }: { title: string; onClose: () => void; wide?: boolean; children: ReactNode }) {
  const id = useId()
  return (
    <Dialog labelledBy={id} look={wide ? 'wide' : 'center'} onClose={onClose}>
      <header className="bg-raised border-line sticky top-0 z-20 flex items-center justify-between gap-4 border-b py-2.5 pr-3 pl-5 sm:pl-6">
        <h2 id={id} className="text-card font-semibold break-words">
          {title}
        </h2>
        <IconButton icon={X} label="Close" onClick={onClose} />
      </header>
      <div className="p-5 sm:p-6">{children}</div>
    </Dialog>
  )
}

interface ConfirmProps {
  title: string
  text: ReactNode
  action: string
  danger?: boolean
  loading?: boolean
  cancel?: string
  onConfirm: () => void
  onClose: () => void
}
export function Confirm({ title, text, action, danger, loading, cancel = 'Cancel', onConfirm, onClose }: ConfirmProps) {
  return (
    <Modal title={title} onClose={onClose}>
      <div className="text-ink-2">{text}</div>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button data-autofocus variant="outline" onClick={onClose}>
          {cancel}
        </Button>
        <Button variant={danger ? 'danger' : 'primary'} loading={loading ?? false} onClick={onConfirm}>
          {action}
        </Button>
      </div>
    </Modal>
  )
}

/** For forms that use useUnsavedWarning. */
export function LeaveDialog({ blocker }: { blocker: Blocker }) {
  if (blocker.state !== 'blocked') return null
  return (
    <Confirm danger title="Leave without saving?" text="What you entered on this page will be lost." action="Leave page" cancel="Keep editing" onClose={() => blocker.reset()} onConfirm={() => blocker.proceed()} />
  )
}
