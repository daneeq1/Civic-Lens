/** Small settings of this browser. Nothing personal and nothing the server relies on is kept here. */
export function readStored(key: string): Record<string, unknown> {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? '{}')
    return value && typeof value === 'object' ? (value as Record<string, unknown>) : {}
  } catch {
    // Blocked storage or a broken entry: the defaults apply.
    return {}
  }
}

export function writeStored(key: string, value: object): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Private windows may refuse. The choice then lasts until the page is closed.
  }
}
