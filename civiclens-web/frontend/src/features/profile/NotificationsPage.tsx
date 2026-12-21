import { BellOff, CheckCheck, Settings, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { timeAgo, type NotificationDto } from '@civiclens/shared'
import { Button, ButtonLink, IconButton } from '@/components/ui/Button'
import { EmptyState, QueryView } from '@/components/ui/Feedback'
import { Page, Pagination } from '@/components/ui/Layout'
import { useFilters } from '@/hooks/useFilters'
import { useNotificationActions, useNotifications, useUnreadCount } from './notifications'

function Item({ note, actions }: { note: NotificationDto; actions: ReturnType<typeof useNotificationActions> }) {
  const unread = !note.readAt
  const read = () => unread && actions.read.mutate(note.id)
  const cover = 'text-left after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus focus-visible:outline-none'
  const title = <span className={unread ? 'font-semibold' : 'font-medium'}>{note.title}</span>
  return (
    <li className="hover:bg-hover relative flex items-start gap-3 py-3.5 pr-2 pl-4 transition-colors sm:pl-5">
      <span aria-hidden className={`mt-1.75 size-2 shrink-0 rounded-full ${unread ? 'bg-primary' : ''}`} />
      <div className="min-w-0 flex-1 text-small">
        {note.link?.startsWith('/') ? (
          <Link to={note.link} onClick={read} className={cover}>
            {title}
          </Link>
        ) : (
          <button type="button" onClick={read} className={cover}>
            {title}
          </button>
        )}
        {unread && <span className="sr-only"> (unread)</span>}
        <p className="text-muted break-words">{note.body}</p>
        <p className="text-muted mt-1 text-caption">{timeAgo(note.createdAt)}</p>
      </div>
      <IconButton icon={Trash2} label={`Delete notification: ${note.title}`} className="z-10" onClick={() => actions.remove.mutate(note.id)} />
    </li>
  )
}

export function NotificationsPage() {
  const filters = useFilters()
  const actions = useNotificationActions()
  const unread = useUnreadCount()
  return (
    <Page
      width="narrow"
      title="Notifications"
      subtitle={unread > 0 ? `${unread} unread` : 'Everything is read'}
      actions={
        <>
          {unread > 0 && (
            <Button variant="outline" size="sm" icon={CheckCheck} loading={actions.readAll.isPending} onClick={() => actions.readAll.mutate()}>
              Mark all read
            </Button>
          )}
          <ButtonLink to="/settings/notifications" variant="outline" size="sm" icon={Settings}>
            Settings
          </ButtonLink>
        </>
      }
    >
      <QueryView query={useNotifications(filters.page)}>
        {({ items, meta }) =>
          items.length === 0 ? (
            <EmptyState icon={BellOff} title="No notifications" message="You will be told here when something happens to your reports." />
          ) : (
            <>
              <ul className="card rows overflow-hidden">
                {items.map((n) => (
                  <Item key={n.id} note={n} actions={actions} />
                ))}
              </ul>
              <Pagination meta={meta} onPage={(p) => filters.update({ page: String(p) })} />
            </>
          )
        }
      </QueryView>
    </Page>
  )
}
