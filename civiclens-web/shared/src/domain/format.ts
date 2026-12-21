const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length >= 2) return `${parts[0]![0]}${parts[1]![0]}`.toUpperCase()
  return name.trim() ? name.trim()[0]!.toUpperCase() : 'U'
}

/** "5m ago", "3h ago", "2d ago", then "Jan 4" - the issue card format. */
export function timeAgo(value: string | Date, now: Date = new Date()): string {
  const date = new Date(value)
  const minutes = Math.max(0, Math.trunc((now.getTime() - date.getTime()) / 60_000))
  if (minutes === 0) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.trunc(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.trunc(hours / 24)
  return days < 7 ? `${days}d ago` : `${MONTHS[date.getMonth()]} ${date.getDate()}`
}

/** "Jan 4, 2026 • 3:07 PM" */
export function formatDateTime(value: string | Date): string {
  const d = new Date(value)
  const hour = d.getHours() % 12 || 12
  const minute = String(d.getMinutes()).padStart(2, '0')
  return `${formatDate(d)} • ${hour}:${minute} ${d.getHours() < 12 ? 'AM' : 'PM'}`
}

const DAY_ONLY = /^\d{4}-\d{2}-\d{2}$/

export function formatDate(value: string | Date): string {
  // A day without a time is the same day everywhere; alone it would be read as midnight UTC.
  const d = new Date(typeof value === 'string' && DAY_ONLY.test(value) ? `${value}T12:00:00` : value)
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`
}

/** "12 minutes remaining" - the challenge countdown format. */
export function timeRemaining(end: string | Date, now: Date = new Date()): string {
  const minutes = Math.max(0, Math.trunc((new Date(end).getTime() - now.getTime()) / 60_000))
  const days = Math.trunc(minutes / 1440)
  if (days > 0) return `${days} days remaining`
  const hours = Math.trunc(minutes / 60)
  return hours > 0 ? `${hours} hours remaining` : `${minutes} minutes remaining`
}
