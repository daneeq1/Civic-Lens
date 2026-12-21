import { zodResolver } from '@hookform/resolvers/zod'
import { History, Lock, MonitorSmartphone } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { changePasswordSchema, timeAgo } from '@civiclens/shared'
import { Badge } from '@/components/ui/Badge'
import { Button, ButtonLink } from '@/components/ui/Button'
import { QueryView } from '@/components/ui/Feedback'
import { TextField } from '@/components/ui/Field'
import { FormError } from '@/components/ui/FormError'
import { Section } from '@/components/ui/Layout'
import { ListSkeleton } from '@/components/ui/Skeleton'
import { useConfirmPassword } from '@/features/auth/fields'
import { useChangePassword, useEndOtherSession, useSessions } from '@/features/profile/api'
import { describeDevice } from '@/features/profile/device'
import { showErrors } from '@/hooks/formErrors'
import { toast } from '@/store/toasts'
import { SettingsPage } from './SettingsLayout'

function PasswordForm() {
  const change = useChangePassword()
  const confirm = useConfirmPassword()
  const form = useForm({ resolver: zodResolver(changePasswordSchema), defaultValues: { currentPassword: '', newPassword: '' } })
  const { errors } = form.formState
  const submit = form.handleSubmit((data) => {
    if (!confirm.check(data.newPassword)) return
    change.mutate(data, {
      onSuccess: () => {
        form.reset()
        confirm.clear()
        toast.success('Password changed. Your other devices were signed out.')
      },
      onError: (error) => showErrors(error, form.setError),
    })
  })
  return (
    <form onSubmit={(e) => void submit(e)} noValidate className="card space-y-5 p-5 sm:p-6">
      <TextField label="Current Password" type="password" icon={Lock} autoComplete="current-password" error={errors.currentPassword?.message} {...form.register('currentPassword')} />
      <TextField label="New Password" type="password" icon={Lock} autoComplete="new-password" hint="At least 8 characters" error={errors.newPassword?.message} {...form.register('newPassword')} />
      {confirm.field}
      <FormError message={errors.root?.message} />
      <Button type="submit" loading={change.isPending}>
        Change Password
      </Button>
    </form>
  )
}

function Sessions() {
  const end = useEndOtherSession()
  return (
    <QueryView query={useSessions()} skeleton={<ListSkeleton rows={2} />}>
      {(sessions) => (
        <ul className="card rows px-5">
          {sessions.map((s) => (
            <li key={s.id} className="flex items-center gap-3.5 py-3.5">
              <MonitorSmartphone className="text-muted size-5 shrink-0" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="text-small font-medium">{describeDevice(s.userAgent)}</p>
                <p className="text-muted text-caption">{[s.ipAddress, `active ${timeAgo(s.lastSeenAt)}`].filter(Boolean).join(' · ')}</p>
              </div>
              {s.isCurrent ? (
                <Badge tone="info">This device</Badge>
              ) : (
                <Button size="sm" variant="outline" aria-disabled={end.isPending} onClick={() => end.mutate(s.id, { onSuccess: () => toast.success('That device was signed out') })}>
                  Sign out
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </QueryView>
  )
}

export function SecurityPage() {
  return (
    <SettingsPage title="Security" subtitle="Your password, and where you are signed in.">
      <Section title="Change Password">
        <PasswordForm />
      </Section>
      <Section
        title="Signed-in Devices"
        subtitle="Sign out whatever you do not recognise, then change your password."
        action={
          <ButtonLink to="/activity" variant="ghost" size="sm" icon={History}>
            Activity log
          </ButtonLink>
        }
      >
        <Sessions />
      </Section>
    </SettingsPage>
  )
}
