import { Bell, BellRing, Pin, Share2, ThumbsUp, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { timeAgo, type TopicDto } from '@civiclens/shared'
import { Avatar } from '@/components/Avatar'
import { Button, IconButton } from '@/components/ui/Button'
import { EmptyState, QueryView } from '@/components/ui/Feedback'
import { Badge } from '@/components/ui/Badge'
import { Page } from '@/components/ui/Layout'
import { Confirm } from '@/components/ui/Modal'
import { share } from '@/hooks/share'
import { useUser } from '@/hooks/useSession'
import { ApiError } from '@/services/api'
import { toast } from '@/store/toasts'
import { DetailSkeleton } from '@/components/ui/Skeleton'
import { useDeleteTopic, useTopic, useTopicAction } from './api'
import { Replies } from './Replies'

function Topic({ topic }: { topic: TopicDto }) {
  const user = useUser()
  const act = useTopicAction(topic.id)
  return (
    <article className="card mb-9 p-5 sm:p-7">
      <div className="mb-3 flex flex-wrap gap-2">
        <Badge>{topic.category}</Badge>
        {topic.isPinned && <Badge tone="accent" icon={Pin}>Pinned</Badge>}
      </div>
      <div className="my-4 flex items-center gap-3 text-small">
        <Avatar name={topic.authorName} verified={topic.authorVerified} />
        <div>
          <p className="font-medium">{topic.authorName}</p>
          <p className="text-muted text-caption">{[topic.district, timeAgo(topic.createdAt), `${topic.views} ${topic.views === 1 ? 'view' : 'views'}`].filter(Boolean).join(' · ')}</p>
        </div>
      </div>
      <p className="text-ink-2 max-w-prose leading-relaxed break-words whitespace-pre-line">{topic.body}</p>
      {topic.tags.length > 0 && <p className="text-primary-ink mt-3 text-small font-medium">{topic.tags.map((t) => `#${t}`).join(' ')}</p>}
      <div className="mt-5 flex flex-wrap gap-2">
        <Button size="sm" variant={topic.hasLiked ? 'tertiary' : 'outline'} icon={ThumbsUp} aria-pressed={topic.hasLiked} aria-disabled={act.isPending} onClick={() => act.mutate('like')}>
          Like ({topic.likes})
        </Button>
        <Button size="sm" variant={topic.isFollowing ? 'tertiary' : 'outline'} icon={topic.isFollowing ? BellRing : Bell} aria-pressed={topic.isFollowing} aria-disabled={act.isPending} onClick={() => act.mutate('follow')}>
          {topic.isFollowing ? 'Following' : 'Follow'}
        </Button>
        {user.role === 'admin' && (
          <Button size="sm" variant="outline" icon={Pin} aria-pressed={topic.isPinned} aria-disabled={act.isPending} onClick={() => act.mutate('pin')}>
            {topic.isPinned ? 'Unpin' : 'Pin'}
          </Button>
        )}
      </div>
    </article>
  )
}

export function TopicPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const query = useTopic(id)
  const remove = useDeleteTopic(id)
  const [deleting, setDeleting] = useState(false)
  const topic = query.data
  const missing = query.error instanceof ApiError && query.error.status === 404
  const confirmDelete = () =>
    remove.mutate(undefined, {
      onSuccess: () => {
        toast.success('The topic was deleted')
        void navigate('/forums', { replace: true })
      },
    })
  return (
    <Page
      back
      title={topic?.title ?? 'Discussion'}
      actions={
        topic && (
          <>
            <Button variant="outline" size="sm" icon={Share2} onClick={() => void share(topic.title, topic.title)}>
              Share
            </Button>
            {topic.canDelete && <IconButton icon={Trash2} label="Delete topic" className="hover:text-danger" onClick={() => setDeleting(true)} />}
          </>
        )
      }
    >
      {missing ? (
        <EmptyState title="Topic not found" message="It may have been deleted by its author." />
      ) : (
        <QueryView query={query} skeleton={<DetailSkeleton />}>
          {(t) => (
            <>
              <Topic topic={t} />
              <Replies topicId={t.id} count={t.replies} />
            </>
          )}
        </QueryView>
      )}
      {deleting && (
        <Confirm danger title="Delete this topic?" text="The topic and all replies are removed for everybody." action="Delete" loading={remove.isPending} onClose={() => setDeleting(false)} onConfirm={confirmDelete} />
      )}
    </Page>
  )
}
