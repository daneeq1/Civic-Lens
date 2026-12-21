import { useQuery } from '@tanstack/react-query'
import { CornerDownLeft, Flag, LoaderCircle, MessagesSquare, Search, type LucideIcon } from 'lucide-react'
import { useId, useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router'
import { STATUS_LABELS, type IssueDto, type TopicDto, type UserDto } from '@civiclens/shared'
import { FOOTER, navigationFor, PROFILE } from '@/app/navigation'
import { Dialog } from '@/components/ui/Modal'
import { useDebouncedInput } from '@/hooks/useDebounced'
import { api } from '@/services/api'
import { useLabel } from './NavLinks'

const MIN_LETTERS = 2
const LIMIT = 5

interface Hit {
  to: string
  title: string
  text?: string
  icon: LucideIcon
}
interface Group {
  title: string
  hits: Hit[]
}

/** The same lists as on the pages themselves, so nobody finds here what they may not see there. */
function useFound(q: string) {
  const enabled = q.length >= MIN_LETTERS
  const issues = useQuery({ queryKey: ['issues', 'search', q], queryFn: () => api.page<IssueDto>('/issues', { scope: 'all', q, limit: LIMIT }), enabled })
  const topics = useQuery({ queryKey: ['forums', 'search', q], queryFn: () => api.page<TopicDto>('/forums', { q, limit: LIMIT }), enabled })
  const groups: Group[] = [
    { title: 'Issues', hits: (issues.data?.items ?? []).map((i) => ({ to: `/issues/${i.id}`, title: i.title, text: `${i.trackingCode} · ${STATUS_LABELS[i.status]} · ${i.constituency}`, icon: Flag })) },
    { title: 'Discussions', hits: (topics.data?.items ?? []).map((t) => ({ to: `/forums/${t.id}`, title: t.title, text: t.category, icon: MessagesSquare })) },
  ]
  return { groups, busy: issues.isFetching || topics.isFetching, failed: issues.isError || topics.isError }
}

function usePages(user: UserDto, q: string): Group {
  const label = useLabel()
  const words = q.toLowerCase().split(/\s+/).filter(Boolean)
  const items = [...navigationFor(user).flatMap((g) => g.items.map((i) => ({ ...i, group: g.title }))), ...[PROFILE, ...FOOTER].map((i) => ({ ...i, group: '' }))]
  const fits = (text: string) => words.every((w) => text.toLowerCase().includes(w))
  const found = items.filter((i) => fits(`${label(i)} ${i.label} ${i.words ?? ''}`))
  const named = (i: (typeof items)[number]) => fits(label(i))
  return {
    title: 'Pages',
    hits: [...found.filter(named), ...found.filter((i) => !named(i))].map((i) => ({ to: i.to, title: label(i), icon: i.icon, ...(i.group === 'Administration' && { text: i.group }) })),
  }
}

export function CommandSearch({ user, onClose }: { user: UserDto; onClose: () => void }) {
  const navigate = useNavigate()
  const id = useId()
  const [q, setQ] = useState('')
  const [text, setText] = useDebouncedInput(q, setQ)
  const [active, setActive] = useState(0)
  const pages = usePages(user, text)
  const { groups, busy, failed } = useFound(q)
  // While typing goes on, the last answer belongs to other words. Nobody should open it by accident.
  const settled = q === text.trim()
  const searching = busy || !settled
  const shown = [pages, ...(settled ? groups : [])].filter((g) => g.hits.length > 0)
  const hits = shown.flatMap((g) => g.hits)
  const current = Math.min(active, hits.length - 1)
  const open = (hit: Hit | undefined) => {
    if (!hit) return
    onClose()
    void navigate(hit.to)
  }
  const keys = (event: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
    if (event.key === 'Enter') {
      event.preventDefault()
      open(hits[current])
    } else if (step && hits.length) {
      event.preventDefault()
      const next = (current + step + hits.length) % hits.length
      setActive(next)
      document.getElementById(`${id}-${next}`)?.scrollIntoView({ block: 'nearest' })
    }
  }
  return (
    <Dialog look="search" label="Search CivicLens" onClose={onClose}>
      <div className="border-line bg-raised sticky top-0 z-10 flex items-center gap-3 border-b px-4">
        {searching ? <LoaderCircle className="text-primary size-5 shrink-0 animate-spin" aria-hidden /> : <Search className="text-muted size-5 shrink-0" aria-hidden />}
        <input
          type="text"
          role="combobox"
          aria-label="Search pages, issues and discussions"
          aria-expanded={hits.length > 0}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={hits.length ? `${id}-${current}` : undefined}
          placeholder="Search pages, issues and discussions"
          maxLength={100}
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            setActive(0)
          }}
          onKeyDown={keys}
          className="placeholder:text-muted min-h-14 w-full min-w-0 bg-transparent text-card outline-none"
        />
        <kbd className="border-line text-muted rounded border px-1.5 font-sans text-label">Esc</kbd>
      </div>
      <div id={`${id}-list`} role="listbox" aria-label="Results" className="p-2">
        {shown.map((group) => (
          <div key={group.title} role="group" aria-label={group.title} className="pb-1.5">
            <p aria-hidden className="text-muted px-3 pt-2 pb-1 text-label font-semibold">
              {group.title}
            </p>
            {group.hits.map((hit) => {
              const index = hits.indexOf(hit)
              const { icon: Icon } = hit
              return (
                <div key={hit.to} id={`${id}-${index}`} role="option" aria-selected={index === current} onPointerMove={() => setActive(index)} onClick={() => open(hit)} className="aria-selected:bg-hover flex min-h-11 cursor-pointer items-center gap-3 rounded-control px-3 py-1.5">
                  <Icon className="text-muted size-4.5 shrink-0" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-small font-medium">{hit.title}</span>
                    {hit.text && <span className="text-muted block truncate text-caption">{hit.text}</span>}
                  </span>
                  {index === current && <CornerDownLeft className="text-muted size-4 shrink-0" aria-hidden />}
                </div>
              )
            })}
          </div>
        ))}
      </div>
      <p role="status" className="text-muted px-5 pb-4 text-caption">
        {failed ? 'Issues and discussions could not be searched. Please try again.' : hits.length === 0 && !searching ? `Nothing found for “${text}”.` : text.length < MIN_LETTERS ? 'Type two letters or more to search issues and discussions too.' : ''}
      </p>
    </Dialog>
  )
}
