export const DAY_MS = 86_400_000
export const iso = (d: Date) => d.toISOString()
export const isoOrNull = (d: Date | null) => d?.toISOString() ?? null
export const dayString = (d: Date) => d.toISOString().slice(0, 10)
export const dayOrNull = (d: Date | null) => (d ? dayString(d) : null)
export const fromDay = (day: string) => new Date(`${day}T00:00:00Z`)
