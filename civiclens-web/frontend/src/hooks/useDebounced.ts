import { useEffect, useState } from 'react'

const DELAY_MS = 350

/** A search box that reports its value once typing pauses, and follows changes made elsewhere ("clear", "back"). */
export function useDebouncedInput(current: string, onSettled: (value: string) => void) {
  const [value, setValue] = useState(current)
  const [seen, setSeen] = useState(current)
  const [sent, setSent] = useState(current)
  if (current !== seen) {
    setSeen(current)
    // Our own report coming back must not undo letters typed in the meantime.
    if (current !== sent) {
      setSent(current)
      setValue(current)
    }
  }
  useEffect(() => {
    const text = value.trim()
    if (text === current) return
    const timer = setTimeout(() => {
      setSent(text)
      onSettled(text)
    }, DELAY_MS)
    return () => clearTimeout(timer)
  })
  return [value, setValue] as const
}
