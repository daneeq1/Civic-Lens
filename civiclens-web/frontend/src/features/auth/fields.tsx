import { useState } from 'react'
import { Lock } from 'lucide-react'
import { Link } from 'react-router'
import { TextField } from '@/components/ui/Field'

const CONFIRM_REQUIRED = 'Please confirm your password'
export const PASSWORD_MISMATCH = 'Passwords do not match'

/** The confirmation never leaves the browser, so it is not part of the shared schema. */
export function useConfirmPassword() {
  const [value, setValue] = useState('')
  const [error, setError] = useState<string>()
  const check = (password: string): boolean => {
    const problem = !value ? CONFIRM_REQUIRED : value !== password ? PASSWORD_MISMATCH : undefined
    setError(problem)
    return !problem
  }
  const field = (
    <TextField
      label="Confirm Password"
      type="password"
      icon={Lock}
      autoComplete="new-password"
      value={value}
      error={error}
      onChange={(e) => {
        setValue(e.target.value)
        setError(undefined)
      }}
    />
  )
  const clear = () => setValue('')
  return { check, field, clear }
}

export const textLink = 'text-primary-ink inline-block rounded-sm font-semibold underline decoration-primary/40 underline-offset-3 hover:decoration-current'
export function TermsLinks() {
  return (
    <>
      <Link to="/terms" target="_blank" className={textLink}>
        Terms of Service
      </Link>{' '}
      and{' '}
      <Link to="/privacy-policy" target="_blank" className={textLink}>
        Privacy Policy
      </Link>
    </>
  )
}
