import { Share2, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { CATEGORY_LABELS, DEPARTMENTS, formatDateTime, type IssueDetailDto } from '@civiclens/shared'
import { Button, IconButton } from '@/components/ui/Button'
import { EmptyState, QueryView } from '@/components/ui/Feedback'
import { Facts, Page } from '@/components/ui/Layout'
import { Confirm } from '@/components/ui/Modal'
import { Notice } from '@/components/ui/Notice'
import { DetailSkeleton } from '@/components/ui/Skeleton'
import { share } from '@/hooks/share'
import { ApiError } from '@/services/api'
import { toast } from '@/store/toasts'
import { AgencyUpdates } from './AgencyUpdates'
import { useDeleteIssue, useIssue } from './api'
import { CategoryLabel, PriorityBadge, StatusBadge, StatusTrack } from './badges'
import { Comments } from './Comments'
import { VoteButton } from './IssueCard'
import { History, Place, StatusSteps } from './IssueFacts'
import { PhotoGallery } from './PhotoGallery'
import { StatusForm } from './StatusForm'

function Summary({ issue }: { issue: IssueDetailDto }) {
  return (
    <section className="card mb-9 overflow-hidden">
      <PhotoGallery urls={issue.imageUrls} title={issue.title} />
      <div className="p-5 sm:p-7">
        <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2">
          <StatusBadge status={issue.status} />
          <PriorityBadge priority={issue.priority} />
          <CategoryLabel category={issue.category} />
        </div>
        <p className="text-muted text-small">
          Reported by {issue.reporterName} · {formatDateTime(issue.createdAt)}
        </p>
        <StatusTrack status={issue.status} className="mt-5" />
        <p className="text-ink-2 mt-5 max-w-prose leading-relaxed break-words whitespace-pre-line">{issue.description}</p>
        <div className="mt-6">
          <VoteButton issue={issue} full />
        </div>
        <Facts
          className="border-line mt-6 border-t pt-2"
          items={[
            ['Tracking ID', issue.trackingCode],
            ['Department', DEPARTMENTS[issue.department]],
            ['Assigned to', issue.assignedTo],
          ]}
        />
      </div>
    </section>
  )
}

function Actions({ issue }: { issue: IssueDetailDto }) {
  const navigate = useNavigate()
  const [deleting, setDeleting] = useState(false)
  const remove = useDeleteIssue(issue.id)
  const text = `Check out this civic issue on CivicLens:\n${issue.title}\n${CATEGORY_LABELS[issue.category]} · ${issue.constituency}`
  const confirmDelete = () =>
    remove.mutate(undefined, {
      onSuccess: () => {
        toast.success('The report was deleted')
        void navigate('/issues', { replace: true })
      },
    })
  return (
    <>
      <Button variant="outline" size="sm" icon={Share2} onClick={() => void share(issue.title, text)}>
        Share
      </Button>
      {issue.canDelete && <IconButton icon={Trash2} label="Delete report" className="hover:text-danger" onClick={() => setDeleting(true)} />}
      {deleting && (
        <Confirm
          danger
          title="Delete this report?"
          text="The report, its photos and its comments are removed for everybody. This cannot be undone."
          action="Delete"
          loading={remove.isPending}
          onClose={() => setDeleting(false)}
          onConfirm={confirmDelete}
        />
      )}
    </>
  )
}

const Details = ({ issue }: { issue: IssueDetailDto }) => (
  <div className="grid grid-cols-1 gap-x-8 lg:grid-cols-[minmax(0,1fr)_21rem]">
    <div className="min-w-0">
      <Summary issue={issue} />
      {issue.canManage && <StatusForm issue={issue} />}
      {issue.resolutionNotes && (
        <Notice tone="success" title="Resolution Notes" className="mb-9">
          <p className="whitespace-pre-line">{issue.resolutionNotes}</p>
        </Notice>
      )}
      <AgencyUpdates issueId={issue.id} updates={issue.agencyUpdates} canManage={issue.canManage} />
      <Comments issueId={issue.id} count={issue.commentCount} />
    </div>
    <aside aria-label="Progress and place" className="min-w-0">
      <StatusSteps issue={issue} />
      <Place issue={issue} />
      <History issue={issue} />
    </aside>
  </div>
)

/** The heading stays in place while the issue loads, so that the keyboard focus on it is not lost. */
export function IssueDetailPage() {
  const { id = '' } = useParams()
  const query = useIssue(id)
  const missing = !query.data && query.error instanceof ApiError && query.error.status === 404
  return (
    <Page back width="wide" title={query.data?.title ?? 'Issue Details'} actions={query.data && <Actions key={id} issue={query.data} />}>
      {missing ? (
        <EmptyState title="Issue not found" message="It may have been withdrawn by its reporter." />
      ) : (
        <QueryView query={query} skeleton={<DetailSkeleton />}>
          {(issue) => <Details key={id} issue={issue} />}
        </QueryView>
      )}
    </Page>
  )
}
