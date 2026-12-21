import { zodResolver } from '@hookform/resolvers/zod'
import { Camera, LogOut } from 'lucide-react'
import { useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { REGION_NAMES, ROLE_LABELS, formatDate, normalizeRegion, shortRegionName, updateProfileSchema, type UpdateProfileInput, type UserDto } from '@civiclens/shared'
import { Avatar } from '@/components/Avatar'
import { Button } from '@/components/ui/Button'
import { SelectField, TextField } from '@/components/ui/Field'
import { FormError } from '@/components/ui/FormError'
import { Facts, Section } from '@/components/ui/Layout'
import { LeaveDialog } from '@/components/ui/Modal'
import { textLink } from '@/features/auth/fields'
import { MAX_BYTES, shrinkPhoto } from '@/features/issues/photos'
import { useUpdatePhoto, useUpdateProfile } from '@/features/profile/api'
import { showErrors } from '@/hooks/formErrors'
import { useUser } from '@/hooks/useSession'
import { useUnsavedWarning } from '@/hooks/useUnsavedWarning'
import { SignOutDialog } from '@/layouts/shell/AccountMenu'
import { toast } from '@/store/toasts'
import { SettingsPage } from './SettingsLayout'

function Photo({ user }: { user: UserDto }) {
  const update = useUpdatePhoto()
  const input = useRef<HTMLInputElement>(null)
  const choose = async (field: HTMLInputElement) => {
    const file = field.files?.[0]
    field.value = ''
    if (!file) return
    const photo = await shrinkPhoto(file)
    if (photo.size > MAX_BYTES) return toast.error('Photos can be at most 5 MB.')
    update.mutate(photo, { onSuccess: () => toast.success('Photo updated') })
  }
  return (
    <div className="flex items-center gap-4">
      <Avatar name={user.displayName} photoUrl={user.photoUrl} size={64} />
      <input ref={input} type="file" accept="image/*" hidden aria-label="Profile photo" onChange={(e) => void choose(e.target)} />
      <Button size="sm" variant="outline" icon={Camera} loading={update.isPending} onClick={() => input.current?.click()}>
        Change photo
      </Button>
    </div>
  )
}

const valuesOf = (user: UserDto) => ({
  displayName: user.displayName,
  phoneNumber: user.phoneNumber ?? '',
  region: normalizeRegion(user.region) ?? '',
  district: user.district ?? '',
})

function ProfileForm({ user }: { user: UserDto }) {
  const update = useUpdateProfile()
  const isCitizen = user.role === 'citizen'
  const form = useForm({ resolver: zodResolver(updateProfileSchema), defaultValues: valuesOf(user) })
  const { errors, isDirty } = form.formState
  const blocker = useUnsavedWarning(isDirty)
  const submit = form.handleSubmit(() => {
    const { displayName, phoneNumber, region, district } = form.getValues()
    // Region and district define an official's area, which only an administrator can change.
    const data = { displayName, phoneNumber, ...(isCitizen && { region, district }) } as UpdateProfileInput
    update.mutate(data, {
      onSuccess: (saved) => {
        form.reset(valuesOf(saved))
        toast.success('Profile updated')
      },
      onError: (error) => showErrors(error, form.setError),
    })
  })
  return (
    <form onSubmit={(e) => void submit(e)} noValidate className="mt-6 space-y-5">
      <TextField label="Full Name" autoComplete="name" error={errors.displayName?.message} {...form.register('displayName')} />
      <TextField label="Phone Number" type="tel" autoComplete="tel" error={errors.phoneNumber?.message} {...form.register('phoneNumber')} />
      {isCitizen && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <SelectField label="Region" error={errors.region?.message} {...form.register('region')}>
            <option value="">Not set</option>
            {REGION_NAMES.map((r) => (
              <option key={r} value={r}>
                {shortRegionName(r)}
              </option>
            ))}
          </SelectField>
          <TextField label="District" placeholder="e.g. Accra Metropolitan" error={errors.district?.message} {...form.register('district')} />
        </div>
      )}
      <FormError message={errors.root?.message} />
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" loading={update.isPending} aria-disabled={!isDirty}>
          Save
        </Button>
        {isDirty && (
          <Button variant="ghost" onClick={() => form.reset()}>
            Discard changes
          </Button>
        )}
      </div>
      <LeaveDialog blocker={blocker} />
    </form>
  )
}

export function AccountPage() {
  const user = useUser()
  const [leaving, setLeaving] = useState(false)
  return (
    <SettingsPage title="Account" subtitle="How you appear to others, and how you can be reached.">
      <Section title="Profile">
        <div className="card p-5 sm:p-6">
          <Photo user={user} />
          <ProfileForm user={user} />
        </div>
      </Section>
      <Section title="Details" subtitle={user.role === 'citizen' ? 'These cannot be changed here.' : 'Only an administrator can change these.'}>
        <Facts
          className="card px-5 py-1"
          items={[
            ['Email', user.email],
            ['Role', user.assemblyRole ?? ROLE_LABELS[user.role]],
            ['Ministry', user.ministry],
            ['Constituency', user.constituency],
            ...(user.role === 'citizen' ? [] : ([['District', user.district], ['Region', user.region]] as [string, string | null][])),
            ['Identity', <Link key="identity" to="/verification" className={textLink}>{user.isVerified ? 'Verified' : 'Not verified'}</Link>],
            ['Member since', formatDate(user.createdAt)],
          ]}
        />
      </Section>
      <Button variant="outline" icon={LogOut} onClick={() => setLeaving(true)}>
        Sign Out
      </Button>
      {leaving && <SignOutDialog onClose={() => setLeaving(false)} />}
    </SettingsPage>
  )
}
