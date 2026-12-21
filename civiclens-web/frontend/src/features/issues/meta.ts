import {
  CircleCheck, Clock, Construction, Ellipsis, Eye, Lightbulb, ShieldAlert, Trash2, TrafficCone, type LucideIcon,
} from 'lucide-react'
import { ISSUE_STATUSES, type IssueCategory, type IssueStatus, type Priority } from '@civiclens/shared'
import type { Tone } from '@/components/ui/Badge'

/** "fill" colours bars and dots, "marker" the pin on the map; both show the same colour. */
export const STATUS_META: Record<IssueStatus, { icon: LucideIcon; tone: Tone; fill: string; marker: string }> = {
  submitted: { icon: Clock, tone: 'neutral', fill: 'bg-control', marker: 'var(--color-control)' },
  acknowledged: { icon: Eye, tone: 'info', fill: 'bg-info', marker: 'var(--color-info)' },
  in_progress: { icon: Construction, tone: 'warning', fill: 'bg-warning', marker: 'var(--color-warning)' },
  resolved: { icon: CircleCheck, tone: 'success', fill: 'bg-success', marker: 'var(--color-success)' },
}
export const statusIndex = (status: IssueStatus) => ISSUE_STATUSES.indexOf(status)

/** "color" is the icon, "tile" the surface behind it. */
export const CATEGORY_META: Record<IssueCategory, { icon: LucideIcon; color: string; tile: string }> = {
  roads: { icon: TrafficCone, color: 'text-roads', tile: 'bg-roads/12' },
  sanitation: { icon: Trash2, color: 'text-sanitation', tile: 'bg-sanitation/12' },
  utilities: { icon: Lightbulb, color: 'text-utilities', tile: 'bg-utilities/12' },
  safety: { icon: ShieldAlert, color: 'text-safety', tile: 'bg-safety/12' },
  other: { icon: Ellipsis, color: 'text-other', tile: 'bg-other/12' },
}

export const PRIORITY_TONE: Record<Priority, Tone> = { low: 'neutral', medium: 'info', high: 'warning', critical: 'danger' }
