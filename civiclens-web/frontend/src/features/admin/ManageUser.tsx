import { Check, Hourglass, ShieldBan, ShieldCheck, X } from 'lucide-react'
import { useState } from 'react'
import { ROLE_LABELS, USER_ROLES, formatDateTime, type UpdateUserInput, type UserDto, type UserRole } from '@civiclens/shared'
import { Button } from '@/components/ui/Button'
import { SelectField } from '@/components/ui/Field'
import { Facts } from '@/components/ui/Layout'
import { Notice } from '@/components/ui/Notice'
import { Confirm, Modal } from '@/components/ui/Modal'
import { useUser } from '@/hooks/useSession'
import { toast } from '@/store/toasts'
import { useUpdateUser } from './api'
import { needsApproval } from './approval'

export function ManageUser({ user, onClose }: { user: UserDto; onClose: () => void }) {
  const me = useUser()
  const update = useUpdateUser()
  const [role, setRole] = useState<UserRole>(user.role)
  const [confirming, setConfirming] = useState<{ title: string; text: string; data: UpdateUserInput } | null>(null)
  const save = (data: UpdateUserInput) =>
    update.mutate(
      { id: user.id, data },
      {
        onSuccess: () => {
          toast.success('Account updated')
          onClose()
        },
        onError: () => setConfirming(null),
      },
    )
  const facts: [string, string | null][] = [
    ['Email', user.email],
    ['Phone', user.phoneNumber],
    ['Office', user.assemblyRole],
    ['Ministry', user.ministry],
    ['Constituency', user.constituency],
    ['District', user.district],
    ['Region', user.region],
    ['Joined', formatDateTime(user.createdAt)],
    ['Last sign-in', user.lastLoginAt && formatDateTime(user.lastLoginAt)],
  ]
  if (confirming) {
    return (
      <Confirm danger title={confirming.title} text={confirming.text} action="Continue" loading={update.isPending} onClose={() => setConfirming(null)} onConfirm={() => save(confirming.data)} />
    )
  }
  const suspended = user.status === 'suspended'
  return (
    <Modal title={user.displayName} onClose={onClose}>
      <Facts className="mb-6" items={facts} />
      {user.id === me.id ? (
        <p className="text-muted text-small">You cannot change your own role or status.</p>
      ) : (
        <div className="space-y-5">
          {needsApproval(user) && (
            <Notice tone="warning" icon={Hourglass}>
              <p className="mb-3">Signed up as {ROLE_LABELS[user.role]}. Check the person&apos;s identity before you approve.</p>
              <div className="flex flex-wrap gap-3">
                <Button size="sm" variant="secondary" icon={Check} loading={update.isPending} onClick={() => save({ officialApproved: true })}>
                  Approve
                </Button>
                <Button size="sm" variant="outline" icon={X} aria-disabled={update.isPending} onClick={() => save({ role: 'citizen' })}>
                  Make citizen
                </Button>
              </div>
            </Notice>
          )}
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <SelectField label="Role" value={role} onChange={(e) => setRole(e.target.value as UserRole)}>
                {USER_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {ROLE_LABELS[r]}
                  </option>
                ))}
              </SelectField>
            </div>
            <Button
              aria-disabled={role === user.role || update.isPending}
              onClick={() => setConfirming({ title: 'Change role?', text: `${user.displayName} becomes ${ROLE_LABELS[role]}.`, data: { role } })}
            >
              Save
            </Button>
          </div>
          <Button
            variant={suspended ? 'secondary' : 'outline'}
            icon={suspended ? ShieldCheck : ShieldBan}
            aria-disabled={update.isPending}
            onClick={() =>
              suspended
                ? save({ status: 'active' })
                : setConfirming({ title: 'Suspend this account?', text: `${user.displayName} is signed out everywhere and cannot sign in until you reactivate the account.`, data: { status: 'suspended' } })
            }
          >
            {suspended ? 'Reactivate account' : 'Suspend account'}
          </Button>
        </div>
      )}
    </Modal>
  )
}
