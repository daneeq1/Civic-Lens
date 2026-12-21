import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react'
import { createPortal } from 'react-dom'
import { useToasts } from '@/store/toasts'

const TONES = {
  success: { icon: CircleCheck, style: 'text-success' },
  error: { icon: CircleAlert, style: 'text-danger' },
  warning: { icon: TriangleAlert, style: 'text-warning' },
  info: { icon: Info, style: 'text-info' },
} as const

export function Toasts() {
  const { toasts, dismiss, dialogs } = useToasts()
  return createPortal(
    <div aria-live="polite" className="no-print pointer-events-none fixed inset-x-4 bottom-[calc(6rem+env(safe-area-inset-bottom))] z-[2000] grid justify-items-center gap-2 lg:right-6 lg:bottom-6 lg:left-auto lg:justify-items-end">
      {toasts.map((t) => {
        const { icon: Icon, style } = TONES[t.tone]
        return (
          <div key={t.id} role={t.tone === 'error' ? 'alert' : 'status'} className="animate-rise border-line bg-raised text-ink shadow-float pointer-events-auto flex max-w-md items-center gap-3 rounded-control border py-1 pr-1 pl-4 text-small font-medium">
            <Icon className={`size-5 shrink-0 ${style}`} aria-hidden />
            <span className="py-2">{t.text}</span>
            <button type="button" aria-label="Close message" onClick={() => dismiss(t.id)} className="text-muted hover:text-ink grid size-10 shrink-0 place-items-center rounded-control">
              <X className="size-4" aria-hidden />
            </button>
          </div>
        )
      })}
    </div>,
    dialogs.at(-1) ?? document.body,
  )
}
