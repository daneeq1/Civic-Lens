import { Pencil, Send, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { LIMITS, commentSchema, timeAgo, type CommentDto } from '@civiclens/shared'
import { Avatar } from '@/components/Avatar'
import { Button, IconButton } from '@/components/ui/Button'
import { EmptyState, QueryView } from '@/components/ui/Feedback'
import { TextArea } from '@/components/ui/Field'
import { Badge } from '@/components/ui/Badge'
import { Pagination, Section } from '@/components/ui/Layout'
import { Confirm } from '@/components/ui/Modal'
import { useUser } from '@/hooks/useSession'
import { errorMessage } from '@/services/api'
import { useComments, useDeleteComment, useSaveComment } from './api'

function CommentForm({ issueId, comment, onDone }: { issueId: string; comment?: CommentDto; onDone?: () => void }) {
  const save = useSaveComment(issueId)
  const [content, setContent] = useState(comment?.content ?? '')
  const [error, setError] = useState<string>()
  const submit = (event: FormEvent) => {
    event.preventDefault()
    const result = commentSchema.safeParse({ content })
    if (!result.success) return setError(result.error.issues[0]?.message)
    save.mutate(
      { ...(comment && { id: comment.id }), content: result.data.content },
      {
        onSuccess: () => {
          setContent('')
          onDone?.()
        },
        onError: (e) => setError(errorMessage(e)),
      },
    )
  }
  return (
    <form onSubmit={submit} className="space-y-2">
      <TextArea
        label={comment ? 'Edit comment' : 'Your comment'}
        placeholder="Add a comment..."
        rows={2}
        maxLength={LIMITS.maxComment}
        value={content}
        error={error}
        onChange={(e) => {
          setContent(e.target.value)
          setError(undefined)
        }}
      />
      <div className="flex justify-end gap-2">
        {comment && (
          <Button variant="ghost" size="sm" {...(onDone && { onClick: onDone })}>
            Cancel
          </Button>
        )}
        <Button type="submit" size="sm" icon={Send} loading={save.isPending}>
          {comment ? 'Save' : 'Comment'}
        </Button>
      </div>
    </form>
  )
}

function CommentItem({ comment, issueId }: { comment: CommentDto; issueId: string }) {
  const user = useUser()
  const remove = useDeleteComment(issueId)
  const [mode, setMode] = useState<'view' | 'edit' | 'delete'>('view')
  const close = () => setMode('view')
  return (
    <li className="flex gap-3 py-4">
      <Avatar name={comment.userName} photoUrl={comment.userPhotoUrl} size={36} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-small">
          <span className="font-semibold">{comment.userName}</span>
          {comment.isOfficial && <Badge tone="info">OFFICIAL</Badge>}
          <span className="text-muted text-caption">
            <time dateTime={comment.createdAt}>{timeAgo(comment.createdAt)}</time>
            {comment.isEdited && ' · edited'}
          </span>
        </div>
        {mode === 'edit' ? (
          <CommentForm issueId={issueId} comment={comment} onDone={close} />
        ) : (
          <p className="mt-1 text-body break-words whitespace-pre-line">{comment.content}</p>
        )}
      </div>
      {mode !== 'edit' && (comment.isMine || user.role === 'admin') && (
        <div className="-mt-2 flex">
          {comment.isMine && <IconButton icon={Pencil} label="Edit comment" onClick={() => setMode('edit')} />}
          <IconButton icon={Trash2} label="Delete comment" onClick={() => setMode('delete')} />
        </div>
      )}
      {mode === 'delete' && (
        <Confirm danger title="Delete comment?" text="This cannot be undone." action="Delete" loading={remove.isPending} onClose={close} onConfirm={() => remove.mutate(comment.id, { onSuccess: close })} />
      )}
    </li>
  )
}

export function Comments({ issueId, count }: { issueId: string; count: number }) {
  const [page, setPage] = useState(1)
  const comments = useComments(issueId, page)
  return (
    <Section title={`${count} ${count === 1 ? 'Comment' : 'Comments'}`}>
      <div className="card p-5 sm:p-6">
        <CommentForm issueId={issueId} />
        <QueryView query={comments}>
          {({ items, meta }) =>
            items.length === 0 ? (
              <EmptyState title="No comments yet" message="Be the first to comment!" />
            ) : (
              <>
                <ul className="rows mt-4">
                  {items.map((c) => (
                    <CommentItem key={c.id} comment={c} issueId={issueId} />
                  ))}
                </ul>
                <Pagination meta={meta} onPage={setPage} />
              </>
            )
          }
        </QueryView>
      </div>
    </Section>
  )
}
