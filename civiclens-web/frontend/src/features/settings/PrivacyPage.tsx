import { Camera, ChartColumn, Download, History, Lock, MapPin, Trash2, UserRound, Users, type LucideIcon } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import type { Preferences } from '@civiclens/shared'
import { Button } from '@/components/ui/Button'
import { Switch, TextField } from '@/components/ui/Field'
import { Badge } from '@/components/ui/Badge'
import { Section } from '@/components/ui/Layout'
import { Modal } from '@/components/ui/Modal'
import { useUser } from '@/hooks/useSession'
import { errorMessage } from '@/services/api'
import { toast } from '@/store/toasts'
import { textLink } from '@/features/auth/fields'
import { useDeleteAccount, useDownloadData } from '@/features/profile/api'
import { SettingsPage } from './SettingsLayout'
import { useSavePreference } from './useSavePreference'

const COLLECTED = [
  { icon: UserRound, title: 'Personal Information', text: 'Name, email, phone number, district', required: true },
  { icon: MapPin, title: 'Location Data', text: 'GPS coordinates when reporting issues', required: false },
  { icon: Camera, title: 'Photos & Media', text: 'Images attached to issue reports. Hidden details such as the camera position are removed.', required: false },
  { icon: ChartColumn, title: 'Usage Analytics', text: 'None at present. CivicLens uses no tracking or advertising.', required: false },
]
type Control = { key: keyof Preferences; label: string; text: string }
const CONTROLS: Control[] = [
  { key: 'locationSharing', label: 'Location Sharing', text: 'Read your position when you open the report form. When off, you choose the place on the map.' },
  { key: 'analyticsEnabled', label: 'Analytics', text: 'Nothing is collected at present. Your choice is kept in case this changes.' },
  { key: 'marketingEmails', label: 'Marketing Emails', text: 'None are sent at present. Your choice is kept in case this changes.' },
  { key: 'thirdPartySharing', label: 'Third-Party Sharing', text: 'Your personal data is not shared at present. Your choice is kept in case this changes.' },
]
const USES = [
  { icon: Users, title: 'Issue Resolution', text: 'Your reports are shown to other members and to the responsible government officials, so that they can be resolved.' },
  { icon: ChartColumn, title: 'Open Data', text: 'Category, place, title and status of reports are public. Names, photos and descriptions are not part of it.' },
  { icon: Lock, title: 'Security', text: 'Passwords are stored only as a hash. Sign-ins are logged to protect your account.' },
]

function DeleteAccount({ onClose }: { onClose: () => void }) {
  const remove = useDeleteAccount()
  const [password, setPassword] = useState('')
  const submit = (event: FormEvent) => {
    event.preventDefault()
    remove.mutate(password, { onSuccess: () => toast.success('Your account was deleted') })
  }
  return (
    <Modal title="Delete All Data?" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <p>
          This action cannot be undone. Your account, profile, settings, votes, points, service requests and messages are permanently deleted.
        </p>
        <p className="text-ink-2">Your reports, comments and forum posts belong to a public record. They stay, but without your name.</p>
        <TextField data-autofocus label="Confirm with your password" type="password" icon={Lock} autoComplete="current-password" required value={password} error={remove.error ? errorMessage(remove.error) : undefined} onChange={(e) => setPassword(e.target.value)} />
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="danger" loading={remove.isPending} aria-disabled={!password}>
            Delete
          </Button>
        </div>
      </form>
    </Modal>
  )
}

/** An icon, a title and a sentence; used by every list on this page. */
const Explained = ({ icon: Icon, title, text, end }: { icon: LucideIcon; title: string; text: string; end?: ReactNode }) => (
  <li className="flex items-start gap-3.5 py-3.5">
    <Icon className="text-muted mt-0.5 size-4.5 shrink-0" aria-hidden />
    <div className="min-w-0 flex-1">
      <p className="text-small font-medium">{title}</p>
      <p className="text-muted text-caption">{text}</p>
    </div>
    {end}
  </li>
)

const right = 'hover:bg-hover flex min-h-16 w-full items-center gap-3.5 px-5 py-3 text-left transition-colors focus-visible:-outline-offset-2 disabled:opacity-60'
const Right = ({ icon: Icon, title, text, danger = false }: { icon: LucideIcon; title: string; text: string; danger?: boolean }) => (
  <>
    <Icon className={`size-4.5 shrink-0 ${danger ? 'text-danger' : 'text-muted'}`} aria-hidden />
    <span>
      <span className={`block text-small font-medium ${danger ? 'text-danger-ink' : ''}`}>{title}</span>
      <span className="text-muted block text-caption">{text}</span>
    </span>
  </>
)

export function PrivacyPage() {
  const { preferences } = useUser()
  const save = useSavePreference()
  const download = useDownloadData()
  const [deleting, setDeleting] = useState(false)
  return (
    <SettingsPage
      title="Data Privacy"
      subtitle={
        <>
          See and control what CivicLens knows about you. The details are in the{' '}
          <Link to="/privacy-policy" className={textLink}>
            Privacy Policy
          </Link>
          .
        </>
      }
    >
      <Section title="Privacy Controls" subtitle="Manage your data sharing preferences">
        <div className="card rows px-5">
          {CONTROLS.map(({ key, label, text }) => (
            <Switch key={key} label={label} description={text} checked={preferences[key] === true} onChange={(on) => save({ [key]: on })} />
          ))}
        </div>
      </Section>
      <Section title="What We Collect" subtitle="Types of data collected by CivicLens">
        <ul className="card rows px-5">
          {COLLECTED.map(({ required, ...item }) => (
            <Explained key={item.title} {...item} end={<Badge tone={required ? 'warning' : 'neutral'}>{required ? 'Required' : 'Optional'}</Badge>} />
          ))}
        </ul>
      </Section>
      <Section title="How Your Data is Used" subtitle="Transparency about data processing">
        <ul className="card rows px-5">
          {USES.map((item) => (
            <Explained key={item.title} {...item} />
          ))}
        </ul>
      </Section>
      <Section title="Your Rights" subtitle="Actions you can take with your data">
        <div className="card rows overflow-hidden">
          <button type="button" className={right} aria-disabled={download.isPending} onClick={() => !download.isPending && download.mutate()}>
            <Right icon={Download} title="Download My Data" text="Get a copy of all your data" />
          </button>
          <Link to="/activity" className={right}>
            <Right icon={History} title="View Activity Log" text="See what was done with your account" />
          </Link>
          <button type="button" className={right} onClick={() => setDeleting(true)}>
            <Right danger icon={Trash2} title="Delete My Data" text="Permanently remove your data" />
          </button>
        </div>
      </Section>
      {deleting && <DeleteAccount onClose={() => setDeleting(false)} />}
    </SettingsPage>
  )
}
