import { Languages, PlayCircle } from 'lucide-react'
import { useNavigate } from 'react-router'
import { LANGUAGES, type LanguageCode } from '@civiclens/shared'
import { Button } from '@/components/ui/Button'
import { SelectField } from '@/components/ui/Field'
import { Section } from '@/components/ui/Layout'
import { useUser } from '@/hooks/useSession'
import { SettingsPage } from './SettingsLayout'
import { useSavePreference } from './useSavePreference'

export function GeneralPage() {
  const { preferences } = useUser()
  const save = useSavePreference()
  const navigate = useNavigate()
  return (
    <SettingsPage title="General" subtitle="Changes on these pages are saved at once, unless there is a button to save them.">
      <Section title="Language">
        <div className="card p-5">
          <SelectField
            label="Language"
            icon={Languages}
            hint="Menus are translated. Other texts are in English for now."
            value={preferences.language}
            onChange={(e) => save({ language: e.target.value as LanguageCode })}
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.nativeName === l.name ? l.name : `${l.nativeName} (${l.name})`}
              </option>
            ))}
          </SelectField>
        </div>
      </Section>
      <Section title="Introduction">
        <div className="card flex flex-wrap items-center justify-between gap-4 p-5">
          <p className="text-muted max-w-sm text-small">Three short steps: how a report is handled, your area, and your preferences.</p>
          <Button variant="outline" size="sm" icon={PlayCircle} onClick={() => void navigate('/onboarding')}>
            Show it again
          </Button>
        </div>
      </Section>
    </SettingsPage>
  )
}
