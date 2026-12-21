import { CircleCheck, CircleDot, FileSearch, Inbox, Lock, type LucideIcon } from 'lucide-react'
import { canHandleAgencyReports, type AgencyReportStatus, type UserDto } from '@civiclens/shared'
import type { Tone } from '@/components/ui/Badge'

export const AGENCY_STATUS_META: Record<AgencyReportStatus, { tone: Tone; icon: LucideIcon }> = {
  submitted: { tone: 'info', icon: Inbox },
  under_review: { tone: 'warning', icon: FileSearch },
  investigating: { tone: 'accent', icon: CircleDot },
  resolved: { tone: 'success', icon: CircleCheck },
  closed: { tone: 'neutral', icon: Lock },
}

/** Approved officers and administrators. The server checks this for every report. */
export const handlesReports = (user: UserDto) =>
  canHandleAgencyReports(user, 'police') || canHandleAgencyReports(user, 'immigration')

export const formatBytes = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`

export const dateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
