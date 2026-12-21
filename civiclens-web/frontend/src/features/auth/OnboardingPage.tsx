import { ArrowLeft, Hourglass } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { REGION_NAMES, ROLE_LABELS, canActAsOfficial, isOfficialRole, normalizeRegion, shortRegionName, type UserDto } from '@civiclens/shared'
import { Wordmark } from '@/components/Logo'
import { Button } from '@/components/ui/Button'
import { SelectField, Switch, TextField } from '@/components/ui/Field'
import { FormError } from '@/components/ui/FormError'
import { Notice } from '@/components/ui/Notice'
import { Track } from '@/components/ui/Track'
import { usePreferences, useUpdateProfile } from '@/features/profile/api'
import { ThemeCards } from '@/features/settings/ThemeCards'
import { useUser } from '@/hooks/useSession'
import { useStepFocus } from '@/hooks/useStepFocus'
import { useTitle } from '@/hooks/useTitle'
import { errorMessage } from '@/services/api'
import { finishOnboarding, onboardingStep, saveOnboardingStep } from '@/store/onboarding'
import { Journey } from './Journey'

interface Area {
  region: string
  district: string
}

function AreaStep({ user, area, onChange }: { user: UserDto; area: Area; onChange: (area: Area) => void }) {
  // The office decides the area of an official; only an administrator can change it.
  if (user.role !== 'citizen') {
    if (!isOfficialRole(user.role)) return <p>You can report, follow and discuss issues like every citizen.</p>
    if (canActAsOfficial(user)) return <p>{user.role === 'admin' ? 'Accounts, identity checks and service requests are in the menu under Administration.' : 'Issues for your office are listed under Issues, In My Area.'}</p>
    return (
      <Notice tone="warning" icon={Hourglass} title={`Your account as ${ROLE_LABELS[user.role]} is being checked`}>
        An administrator approves every official account first. Until then you can use CivicLens like every citizen, and you will be notified.
      </Notice>
    )
  }
  return (
    <div className="space-y-4">
      <SelectField label="Region (optional)" value={area.region} onChange={(e) => onChange({ ...area, region: e.target.value })}>
        <option value="">Select your region</option>
        {REGION_NAMES.map((r) => (
          <option key={r} value={r}>
            {shortRegionName(r)}
          </option>
        ))}
      </SelectField>
      <TextField label="District (optional)" placeholder="e.g. Accra Metropolitan" maxLength={100} value={area.district} onChange={(e) => onChange({ ...area, district: e.target.value })} />
    </div>
  )
}

function PreferencesStep({ user }: { user: UserDto }) {
  const save = usePreferences()
  const { preferences: p } = user
  return (
    <div className="space-y-5">
      <div className="card rows px-4">
        <Switch label="Notifications" description="Tell me on CivicLens when something happens to my reports" checked={p.notificationsEnabled} onChange={(on) => save.mutate({ notificationsEnabled: on })} />
        <Switch label="Email notifications" description="Also send them to my email address" checked={p.emailNotifications} onChange={(on) => save.mutate({ emailNotifications: on })} />
        <Switch label="Location" description="Find my position when I open the report form. Your browser asks you first." checked={p.locationSharing} onChange={(on) => save.mutate({ locationSharing: on })} />
      </div>
      <ThemeCards />
    </div>
  )
}

/** Shown once after the registration. The step is remembered in this browser, so a reload continues where it stopped. */
export function OnboardingPage() {
  const user = useUser()
  const navigate = useNavigate()
  const update = useUpdateProfile()
  const [area, setArea] = useState<Area>({ region: normalizeRegion(user.region) ?? '', district: user.district ?? '' })
  const citizen = user.role === 'citizen'
  const steps: { title: string; text: string; content: ReactNode }[] = [
    { title: `Welcome, ${user.displayName.split(' ')[0]}`, text: 'This is what happens to every report on CivicLens.', content: <Journey /> },
    {
      title: citizen ? 'Where do you live?' : 'Your account',
      text: citizen ? 'It is filled in for you when you report something. You can change it at any time.' : 'What you can do with your account.',
      content: <AreaStep user={user} area={area} onChange={setArea} />,
    },
    { title: 'Make it yours', text: 'You find all of this again in the settings.', content: <PreferencesStep user={user} /> },
  ]
  const [step, setStep] = useState(() => Math.min(onboardingStep(user.id) ?? 0, steps.length - 1))
  const heading = useStepFocus(step)
  const { title, text, content } = steps[step]!
  const last = step === steps.length - 1
  useTitle(title)
  const finish = () => {
    finishOnboarding(user.id)
    void navigate('/', { replace: true })
  }
  const go = (next: number) => {
    // Opened again from the settings, it must not come back by itself.
    if (onboardingStep(user.id) !== null) saveOnboardingStep(user.id, next)
    setStep(next)
  }
  const onward = () => (last ? finish() : go(step + 1))
  const areaChanged = citizen && step === 1 && (area.region !== (normalizeRegion(user.region) ?? '') || area.district.trim() !== (user.district ?? ''))
  const next = () => (areaChanged ? update.mutate({ region: area.region, district: area.district.trim() }, { onSuccess: onward }) : onward())
  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-8 sm:pt-[max(2rem,env(safe-area-inset-top))] sm:pb-[max(2rem,env(safe-area-inset-bottom))]">
      <header className="flex items-center justify-between">
        <Wordmark />
        <Button variant="ghost" size="sm" onClick={finish}>
          Skip introduction
        </Button>
      </header>
      <main className="flex flex-1 flex-col py-8 sm:justify-center">
        <div className="mb-8">
          <p className="text-muted mb-2 text-label font-semibold">
            Step {step + 1} of {steps.length}
          </p>
          <Track steps={steps.length} current={step} />
        </div>
        <div key={step} className="animate-rise">
          <h1 ref={heading} tabIndex={-1} className="text-title font-bold outline-none">
            {title}
          </h1>
          <p className="text-muted mt-1.5 mb-7">{text}</p>
          {content}
        </div>
        <div className="mt-8 space-y-4">
          <FormError message={update.isError ? errorMessage(update.error) : undefined} />
          <div className="flex justify-between gap-3">
            {step > 0 ? (
              <Button variant="outline" icon={ArrowLeft} onClick={() => go(step - 1)}>
                Back
              </Button>
            ) : (
              <span />
            )}
            <Button loading={update.isPending} onClick={next}>
              {last ? 'Go to CivicLens' : 'Continue'}
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}
