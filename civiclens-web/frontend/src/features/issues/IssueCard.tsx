import { MapPin, MessageCircle, ThumbsUp } from 'lucide-react'
import { Link } from 'react-router'
import { STATUS_LABELS, shortRegionName, timeAgo, type IssueDto } from '@civiclens/shared'
import { assetUrl } from '@/services/api'
import { useVote } from './api'
import { CategoryLabel, CategoryTile, StatusBadge, StatusTrack } from './badges'

export function VoteButton({ issue, full = false }: { issue: Pick<IssueDto, 'id' | 'title' | 'hasUpvoted' | 'upvotes'>; full?: boolean }) {
  const vote = useVote()
  return (
    <button
      type="button"
      aria-pressed={issue.hasUpvoted}
      aria-label={`Upvote "${issue.title}", ${issue.upvotes} upvotes`}
      // Not "disabled", which would take the keyboard focus away.
      aria-disabled={vote.isPending}
      onClick={() => !vote.isPending && vote.mutate(issue.id)}
      className="border-line text-ink-2 hover:border-control hover:bg-hover aria-pressed:border-transparent aria-pressed:bg-primary-soft aria-pressed:text-primary-ink relative z-10 inline-flex min-h-9 items-center gap-2 rounded-full border px-3.5 text-small font-semibold tabular-nums transition-colors"
    >
      <ThumbsUp className={`size-4 transition-transform duration-200 ease-spring ${issue.hasUpvoted ? 'scale-110 fill-current' : ''}`} aria-hidden />
      {issue.upvotes}
      {full && (issue.upvotes === 1 ? ' Upvote' : ' Upvotes')}
    </button>
  )
}

export function IssueCard({ issue, rank }: { issue: IssueDto; rank?: number }) {
  const [photo] = issue.imageUrls
  return (
    // The title link covers the card; the vote button lies above it.
    <article className="card lift has-[a:focus-visible]:outline-focus relative flex h-full flex-col p-4 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 sm:p-5">
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <span className="flex items-center gap-2.5">
          {rank && <span className="text-accent-ink bg-accent-soft rounded-md px-1.5 py-0.5 text-label font-bold tabular-nums">#{rank}</span>}
          <CategoryLabel category={issue.category} />
        </span>
        <StatusBadge status={issue.status} />
      </div>
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 text-card font-semibold">
            <Link to={`/issues/${issue.id}`} className="outline-none after:absolute after:inset-0 after:rounded-card">
              {issue.title}
            </Link>
          </h3>
          <p className="text-muted mt-1.5 line-clamp-2 text-small">{issue.description}</p>
        </div>
        {photo && <img src={assetUrl(photo)} alt="" loading="lazy" width={84} height={84} className="bg-sunken size-21 shrink-0 rounded-control object-cover" />}
      </div>
      <p className="text-muted mt-3 flex items-center gap-1.5 text-caption">
        <MapPin className="size-3.5 shrink-0" aria-hidden />
        <span className="truncate">
          {issue.constituency}, {shortRegionName(issue.region)}
        </span>
      </p>
      <div className="mt-auto pt-4">
        <StatusTrack status={issue.status} />
        <div className="mt-3 flex items-center gap-4">
          <VoteButton issue={issue} />
          <span className="text-muted inline-flex items-center gap-1.5 text-small tabular-nums">
            <MessageCircle className="size-4" aria-hidden />
            {issue.commentCount}
            <span className="sr-only">comments</span>
          </span>
          <p className="text-muted ml-auto min-w-0 truncate text-caption">
            {issue.reporterName} · <time dateTime={issue.createdAt}>{timeAgo(issue.createdAt)}</time>
          </p>
        </div>
      </div>
    </article>
  )
}

export const IssueGrid = ({ issues }: { issues: IssueDto[] }) => (
  <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
    {issues.map((issue) => (
      <li key={issue.id}>
        <IssueCard issue={issue} />
      </li>
    ))}
  </ul>
)

/** One line per issue, for narrow columns. */
export const IssueRow = ({ issue }: { issue: IssueDto }) => (
  <Link to={`/issues/${issue.id}`} className="hover:bg-hover flex items-center gap-3 px-4 py-3.5 transition-colors focus-visible:-outline-offset-2">
    <CategoryTile category={issue.category} />
    <span className="min-w-0 flex-1">
      <span className="block truncate text-small font-semibold">{issue.title}</span>
      <StatusTrack status={issue.status} className="my-1.5 max-w-40" />
      <span className="text-muted block text-caption">
        {STATUS_LABELS[issue.status]} · {timeAgo(issue.updatedAt)}
      </span>
    </span>
  </Link>
)
