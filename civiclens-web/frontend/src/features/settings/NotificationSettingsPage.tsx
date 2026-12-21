import { Switch } from '@/components/ui/Field'
import { useT, useUser } from '@/hooks/useSession'
import { SettingsPage } from './SettingsLayout'
import { useSavePreference } from './useSavePreference'

export function NotificationSettingsPage() {
  const t = useT()
  const { email, preferences: p } = useUser()
  const save = useSavePreference()
  return (
    <SettingsPage title={t('notification_settings')} subtitle="Choose how CivicLens tells you that something happened.">
      <div className="card rows px-5">
        <Switch label="Notifications" description="Show changes to your reports, requests and topics on CivicLens" checked={p.notificationsEnabled} onChange={(on) => save({ notificationsEnabled: on })} />
        <Switch label={t('email_notifications')} description={`Also send them to ${email}`} checked={p.emailNotifications} onChange={(on) => save({ emailNotifications: on })} />
      </div>
    </SettingsPage>
  )
}
