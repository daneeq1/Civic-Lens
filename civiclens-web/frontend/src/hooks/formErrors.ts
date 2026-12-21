import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import { ApiError, errorMessage } from '@/services/api'

/** Shows what the server rejected beside the field, or above the button when it is about the whole form. */
export function showErrors<T extends FieldValues>(error: unknown, setError: UseFormSetError<T>): void {
  const fields = error instanceof ApiError ? Object.entries(error.fields) : []
  for (const [name, message] of fields) setError(name as Path<T>, { message })
  if (fields.length === 0) setError('root', { message: errorMessage(error) })
}
