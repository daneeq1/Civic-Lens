import { Reply, Send, ThumbsUp, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { replySchema, timeAgo, type ReplyDto } from '@civiclens/shared'
import { Avatar } from '@/components/Avatar'
import { Button, IconButton } from '@/components/ui/Button'
import { QueryView } from '@/components/ui/Feedback'
import { TextArea } from '@/components/ui/Field'
import { Pagination, Section } from '@/components/ui/Layout'
import { Confirm } from '@/components/ui/Modal'
import { errorMessage } from '@/services/api'
import { useDeleteReply, useLikeReply, useReplies, useReply } from './api'

function ReplyForm({ topicId, parent, onDone }: { topicId: string; parent: ReplyDto | null; onDone: () => void }) {
  const send = useReply(topicId)
  const [content, setContent] = useState('')
  const [error, setError] = useState<string>()
  const field = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    if (parent) field.current?.focus()
  }, [parent])
  const submit = (event: FormEvent) => {
    event.preventDefault()
    const result = replySchema.safeParse({ content })
    if (!result.success) return setError(result.error.issues[0]?.message)
    send.mutate(
      { content: result.data.content, ...(parent && { parentId: parent.id }) },
      {
        onSuccess: () => {
          setContent('')
          onDone()
        },
        onError: (e) => setError(errorMessage(e)),
      },
    )
  }
  return (
    <form onSubmit={submit} className="card mb-4 space-y-3 p-5">
      {parent && (
        <p className="bg-primary-soft text-primary-ink flex items-center justify-between rounded-control pl-3 text-small font-medium">
          Reply to {parent.authorName}
          <IconButton icon={X} label="Reply to the topic instead" onClick={onDone} />
        </p>
      )}
      <TextArea
        ref={field}
        label="Your reply"
        placeholder="Add a reply..."
        rows={2}
        maxLength={2000}
        value={content}
        error={error}
        onChange={(e) => {
          setContent(e.target.value)
          setError(undefined)
        }}
      />
      <div className="text-right">
        <Button type="submit" size="sm" icon={Send} loading={send.isPending}>
          Reply
        </Button>
      </div>
    </form>
  )
}

const action = 'inline-flex min-h-9 items-center gap-1.5 rounded-control px-2 text-small font-medium hover:bg-hover transition-colors'

function ReplyItem({ reply, parent, topicId, onReply }: { reply: ReplyDto; parent: ReplyDto | undefined; topicId: string; onReply: () => void }) {
  const like = useLikeReply(topicId)
  const remove = useDeleteReply(topicId)
  const [deleting, setDeleting] = useState(false)
  const close = () => setDeleting(false)
  return (
    <li className={`card flex gap-3 p-4 sm:p-5 ${reply.parentId ? 'ml-6 sm:ml-12' : ''}`}>
      <Avatar name={reply.authorName} verified={reply.authorVerified} size={36} />
      <div className="min-w-0 flex-1">
        <p className="text-small">
          <span className="font-semibold">{reply.authorName}</span> <span className="text-muted text-caption">{timeAgo(reply.createdAt)}</span>
        </p>
        {parent && <p className="text-muted text-caption">in reply to {parent.authorName}</p>}
        <p className="mt-1.5 break-words whitespace-pre-line">{reply.content}</p>
        <div className="mt-1 -ml-2 flex">
          <button type="button" aria-pressed={reply.hasLiked} aria-disabled={like.isPending} onClick={() => !like.isPending && like.mutate(reply.id)} className={`${action} ${reply.hasLiked ? 'text-primary-ink' : 'text-muted'}`}>
            <ThumbsUp className={`size-4 ${reply.hasLiked ? 'fill-current' : ''}`} aria-hidden />
            Like ({reply.likes})
          </button>
          <button type="button" onClick={onReply} className={`${action} text-muted`}>
            <Reply className="size-4" aria-hidden />
            Reply
          </button>
          {reply.canDelete && (
            <button type="button" onClick={() => setDeleting(true)} className={`${action} text-danger ml-auto`}>
              <Trash2 className="size-4" aria-hidden />
              Delete
            </button>
          )}
        </div>
      </div>
      {deleting && (
        <Confirm danger title="Delete reply?" text="This cannot be undone." action="Delete" loading={remove.isPending} onClose={close} onConfirm={() => remove.mutate(reply.id, { onSuccess: close })} />
      )}
    </li>
  )
}

/** Answers directly below what they answer; the API returns them by date. */
function threaded(replies: ReplyDto[]): ReplyDto[] {
  const known = new Set(replies.map((r) => r.id))
  const below = (parent: ReplyDto): ReplyDto[] => [parent, ...replies.filter((r) => r.parentId === parent.id).flatMap(below)]
  return replies.filter((r) => !r.parentId || !known.has(r.parentId)).flatMap(below)
}

export function Replies({ topicId, count }: { topicId: string; count: number }) {
  const [page, setPage] = useState(1)
  const [parent, setParent] = useState<ReplyDto | null>(null)
  const replies = useReplies(topicId, page)
  return (
    <Section title={`Replies (${count})`}>
      <ReplyForm topicId={topicId} parent={parent} onDone={() => setParent(null)} />
      <QueryView query={replies}>
        {({ items, meta }) => (
          <>
            <ul className="space-y-3">
              {threaded(items).map((r) => (
                <ReplyItem key={r.id} reply={r} parent={items.find((p) => p.id === r.parentId)} topicId={topicId} onReply={() => setParent(r)} />
              ))}
            </ul>
            <Pagination meta={meta} onPage={setPage} />
          </>
        )}
      </QueryView>
    </Section>
  )
}
