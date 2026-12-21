import { Eye, EyeOff, type LucideIcon } from 'lucide-react'
import { useId, useState, type ComponentProps, type ReactNode } from 'react'

interface FieldProps {
  label: string
  error?: string | undefined
  hint?: string
  icon?: LucideIcon
}

/** Also used by the search boxes, so that every input looks the same. */
export const control = (error = false, icon = false) =>
  `w-full min-h-11 rounded-control border bg-surface px-3.5 py-2.5 text-body text-ink transition-[border-color,box-shadow] duration-150 focus:outline-none focus:ring-3 disabled:bg-sunken disabled:text-muted ${
    icon ? 'pl-10.5' : ''
  } ${error ? 'border-danger focus:ring-danger/25' : 'border-control/70 hover:border-control focus:border-primary focus:ring-primary/25'}`

function Wrapper({ id, label, error, hint, icon: Icon, children }: FieldProps & { id: string; children: ReactNode }) {
  // The star is part of the name, and is said in words at the top of long forms.
  const required = label.endsWith(' *')
  const optional = / \(optional\)$/i.exec(label)?.[0]
  const name = required ? label.slice(0, -2) : optional ? label.slice(0, -optional.length) : label
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-small font-medium">
        {name}
        {required && <span className="text-danger"> *</span>}
        {optional && <span className="text-muted font-normal">{optional}</span>}
      </label>
      <div className="relative">
        {children}
        {Icon && <Icon className="text-muted pointer-events-none absolute top-3.25 left-3.5 size-4.5" aria-hidden />}
      </div>
      {hint && !error && (
        <p id={`${id}-hint`} className="text-muted mt-1.5 text-caption">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-danger animate-drop mt-1.5 text-caption font-medium">
          {error}
        </p>
      )}
    </div>
  )
}

const aria = (id: string, error?: string, hint?: string) => ({
  id,
  'aria-invalid': error ? true : undefined,
  'aria-describedby': error ? `${id}-error` : hint ? `${id}-hint` : undefined,
})

export function TextField({ label, error, hint, icon, type, ...props }: FieldProps & ComponentProps<'input'>) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const isPassword = type === 'password'
  const Toggle = visible ? EyeOff : Eye
  return (
    <Wrapper id={id} label={label} error={error} {...(hint && { hint })} {...(icon && { icon })}>
      <input {...aria(id, error, hint)} type={isPassword && visible ? 'text' : type} className={`${control(!!error, !!icon)} ${isPassword ? 'pr-12' : ''}`} {...props} />
      {isPassword && (
        <button
          type="button"
          aria-label={visible ? 'Hide password' : 'Show password'}
          onClick={() => setVisible(!visible)}
          className="text-muted hover:text-ink absolute top-0.5 right-0.5 grid size-10 place-items-center rounded-control"
        >
          <Toggle className="size-4.5" aria-hidden />
        </button>
      )}
    </Wrapper>
  )
}

export function TextArea({ label, error, hint, ...props }: FieldProps & ComponentProps<'textarea'>) {
  const id = useId()
  return (
    <Wrapper id={id} label={label} error={error} {...(hint && { hint })}>
      <textarea rows={4} {...aria(id, error, hint)} className={control(!!error)} {...props} />
    </Wrapper>
  )
}

export function SelectField({ label, error, hint, icon, children, ...props }: FieldProps & ComponentProps<'select'>) {
  const id = useId()
  return (
    <Wrapper id={id} label={label} error={error} {...(hint && { hint })} {...(icon && { icon })}>
      <select {...aria(id, error, hint)} className={`${control(!!error, !!icon)} select-arrow pr-9 text-ellipsis`} {...props}>
        {children}
      </select>
    </Wrapper>
  )
}

export function Checkbox({ children, error, ...props }: { error?: string | undefined } & ComponentProps<'input'>) {
  const id = useId()
  return (
    <div>
      <label className="flex min-h-11 items-start gap-3 py-2 text-small">
        <input type="checkbox" className="accent-primary mt-0.5 size-4.5 shrink-0" {...aria(id, error)} {...props} />
        <span>{children}</span>
      </label>
      {error && (
        <p id={`${id}-error`} role="alert" className="text-danger animate-drop text-caption font-medium">
          {error}
        </p>
      )}
    </div>
  )
}

export function Switch({
  label, description, checked, onChange, disabled,
}: { label: string; description?: string; checked: boolean; onChange: (on: boolean) => void; disabled?: boolean }) {
  return (
    <label className="relative flex min-h-14 cursor-pointer items-center justify-between gap-5 py-3">
      <span className="min-w-0 break-words">
        <span className="block text-body font-medium">{label}</span>
        {description && <span className="text-muted mt-0.5 block text-caption">{description}</span>}
      </span>
      <input type="checkbox" role="switch" className="peer sr-only" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span
        aria-hidden
        className="peer-checked:bg-primary peer-focus-visible:outline-focus bg-control after:bg-surface relative h-6.5 w-11.5 shrink-0 rounded-full transition-colors duration-200 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-disabled:opacity-50 after:absolute after:top-0.75 after:left-0.75 after:size-5 after:rounded-full after:shadow-sm after:transition-transform after:duration-200 after:ease-spring peer-checked:after:translate-x-5"
      />
    </label>
  )
}

/** One choice out of a few, each with room for a picture or an explanation. */
export function RadioCards<T extends string>({
  label, name, value, options, onChange, columns = '',
}: { label: string; name: string; value: T; options: { value: T; label: string; text?: string; picture?: ReactNode }[]; onChange: (value: T) => void; columns?: string }) {
  return (
    <fieldset>
      <legend className="mb-2 text-small font-medium">{label}</legend>
      <div className={`grid grid-cols-1 gap-3 ${columns}`}>
        {options.map((o) => (
          <label key={o.value} className="border-line hover:border-control has-checked:border-primary has-checked:bg-primary-soft has-focus-visible:outline-focus block cursor-pointer rounded-card border bg-surface p-3 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
            {o.picture}
            <span className="flex items-start gap-2.5">
              <input type="radio" name={name} value={o.value} checked={o.value === value} onChange={() => onChange(o.value)} className="accent-primary mt-0.75 size-4 shrink-0 outline-none" />
              <span>
                <span className="block text-small font-semibold">{o.label}</span>
                {o.text && <span className="text-muted block text-caption">{o.text}</span>}
              </span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
