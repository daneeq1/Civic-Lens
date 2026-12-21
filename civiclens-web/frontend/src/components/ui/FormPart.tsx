import type { ReactNode } from 'react'

/** A numbered step of a long form. The heading is the legend, so screen readers name the group with every field. */
export function FormPart({ number, title, text, children }: { number: number; title: string; text: string; children: ReactNode }) {
  return (
    <fieldset className="card p-5 sm:p-6">
      <legend className="sr-only">{title}</legend>
      <div aria-hidden className="mb-5 flex gap-3.5">
        <span className="bg-primary-soft text-primary-ink grid size-8 shrink-0 place-items-center rounded-full text-small font-bold">{number}</span>
        <div>
          <p className="text-section font-semibold">{title}</p>
          <p className="text-muted text-small">{text}</p>
        </div>
      </div>
      <div className="space-y-5">{children}</div>
    </fieldset>
  )
}
