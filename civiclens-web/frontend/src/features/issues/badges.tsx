import { CATEGORY_LABELS, ISSUE_STATUSES, PRIORITIES, STATUS_LABELS, type IssueCategory, type IssueStatus, type Priority } from '@civiclens/shared'
import { Badge } from '@/components/ui/Badge'
import { Track } from '@/components/ui/Track'
import { CATEGORY_META, PRIORITY_TONE, STATUS_META, statusIndex } from './meta'

export function StatusBadge({ status }: { status: IssueStatus }) {
  const { icon, tone } = STATUS_META[status]
  return (
    <Badge tone={tone} icon={icon}>
      {STATUS_LABELS[status]}
    </Badge>
  )
}

export const StatusTrack = ({ status, className }: { status: IssueStatus; className?: string }) => (
  <Track steps={ISSUE_STATUSES.length} current={statusIndex(status)} tone={STATUS_META[status].fill} {...(className && { className })} />
)

/** Icon and name of the category, quiet enough to stand above a title. */
export function CategoryLabel({ category }: { category: IssueCategory }) {
  const { icon: Icon, color } = CATEGORY_META[category]
  return (
    <span className="text-ink-2 inline-flex items-center gap-1.5 text-caption font-medium">
      <Icon className={`size-4 ${color}`} aria-hidden />
      {CATEGORY_LABELS[category]}
    </span>
  )
}

export function CategoryTile({ category }: { category: IssueCategory }) {
  const { icon: Icon, color, tile } = CATEGORY_META[category]
  return (
    <span aria-hidden className={`grid size-10 shrink-0 place-items-center rounded-control ${color} ${tile}`}>
      <Icon className="size-5" />
    </span>
  )
}

export const PriorityBadge = ({ priority }: { priority: Priority }) => <Badge tone={PRIORITY_TONE[priority]}>{PRIORITIES[priority].label} priority</Badge>
