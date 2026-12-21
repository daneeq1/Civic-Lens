import { Hourglass, ShieldBan, UserSearch } from 'lucide-react'
import { useState } from 'react'
import { ROLE_LABELS, USER_ROLES, formatDate, type UserDto } from '@civiclens/shared'
import { Avatar } from '@/components/Avatar'
import { EmptyState, QueryView } from '@/components/ui/Feedback'
import { SelectField } from '@/components/ui/Field'
import { Badge } from '@/components/ui/Badge'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Page, Pagination, Tabs } from '@/components/ui/Layout'
import { SearchField } from '@/components/ui/SearchField'
import { useFilters } from '@/hooks/useFilters'
import { useUsers } from './api'
import { needsApproval } from './approval'
import { ManageUser } from './ManageUser'

const Badges = ({ user }: { user: UserDto }) => (
  <span className="flex flex-wrap gap-2">
    {needsApproval(user) && (
      <Badge tone="warning" icon={Hourglass}>
        Waiting for approval
      </Badge>
    )}
    {user.status === 'suspended' && (
      <Badge tone="danger" icon={ShieldBan}>
        Suspended
      </Badge>
    )}
    {user.status !== 'suspended' && !needsApproval(user) && <Badge tone="success">Active</Badge>}
  </span>
)

/** The name opens the account, and so does a click anywhere in the row. */
const Person = ({ user, onOpen }: { user: UserDto; onOpen: () => void }) => (
  <span className="flex items-center gap-3">
    <Avatar name={user.displayName} photoUrl={user.photoUrl} verified={user.isVerified} size={36} />
    <span className="min-w-0">
      <button type="button" onClick={onOpen} className="block max-w-full truncate text-left font-semibold">
        {user.displayName}
      </button>
      <span className="text-muted block truncate text-caption">{user.email}</span>
    </span>
  </span>
)

const columns = (open: (user: UserDto) => void): Column<UserDto>[] => [
  { header: 'Name', isHeading: true, className: 'max-w-xs', cell: (u) => <Person user={u} onOpen={() => open(u)} /> },
  { header: 'Role', cell: (u) => ROLE_LABELS[u.role] },
  { header: 'Status', cell: (u) => <Badges user={u} /> },
  { header: 'Joined', className: 'whitespace-nowrap', cell: (u) => formatDate(u.createdAt) },
]

const VIEWS = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Waiting for approval' },
  { value: 'suspended', label: 'Suspended' },
]

export function AdminUsersPage() {
  const filters = useFilters()
  const [opened, setOpened] = useState<string | null>(null)
  const [q, role, sort, pending, status] = ['q', 'role', 'sort', 'pending', 'status'].map(filters.get)
  const users = useUsers({ q, role, sort, pending, status, page: filters.page })
  const selected = users.data?.items.find((u) => u.id === opened)
  return (
    <Page width="wide" title="Users" subtitle="Approve officials, change roles and suspend accounts.">
      <Tabs
        label="Accounts"
        tabs={VIEWS}
        value={pending ? 'pending' : (status ?? '')}
        onChange={(v) => filters.update({ pending: v === 'pending' ? 'true' : null, status: v === 'suspended' ? v : null })}
      />
      <div className="mb-5 grid grid-cols-1 items-end gap-3 md:grid-cols-[1fr_14rem_11rem]">
        <SearchField label="Search users" placeholder="Search by name or email" value={q ?? ''} onSearch={(v) => filters.update({ q: v })} />
        <SelectField label="Role" value={role} onChange={(e) => filters.update({ role: e.target.value })}>
          <option value="">All roles</option>
          {USER_ROLES.map((r) => (
            <option key={r} value={r}>
              {ROLE_LABELS[r]}
            </option>
          ))}
        </SelectField>
        <SelectField label="Sort by" value={sort || 'newest'} onChange={(e) => filters.update({ sort: e.target.value })}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="name">Name</option>
        </SelectField>
      </div>
      <QueryView query={users}>
        {({ items, meta }) =>
          items.length === 0 ? (
            <EmptyState icon={UserSearch} title="No users found" message="Try another search or filter." />
          ) : (
            <>
              <p className="text-muted mb-2.5 text-small" aria-live="polite">
                {meta.total} {meta.total === 1 ? 'account' : 'accounts'}
              </p>
              <DataTable
                label="Users"
                rows={items}
                rowKey={(u) => u.id}
                columns={columns((u) => setOpened(u.id))}
                onRow={(u) => setOpened(u.id)}
                card={(u) => (
                  <>
                    <Person user={u} onOpen={() => setOpened(u.id)} />
                    <span className="mt-3 flex flex-wrap items-center gap-2">
                      <Badge>{ROLE_LABELS[u.role]}</Badge>
                      <Badges user={u} />
                    </span>
                  </>
                )}
              />
              <Pagination meta={meta} onPage={(p) => filters.update({ page: String(p) })} />
            </>
          )
        }
      </QueryView>
      {selected && <ManageUser key={selected.id} user={selected} onClose={() => setOpened(null)} />}
    </Page>
  )
}
