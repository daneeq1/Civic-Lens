import { useEffect, useRef } from 'react'

/** Moves focus to the heading of each new step, so that screen readers announce it. */
export function useStepFocus(step: unknown) {
  const ref = useRef<HTMLHeadingElement>(null)
  const first = useRef(true)
  useEffect(() => {
    if (first.current) first.current = false
    else ref.current?.focus()
  }, [step])
  return ref
}
