import { zodResolver } from '@hookform/resolvers/zod'
import { BadgeCheck, Calendar, Hourglass, IdCard, Phone, ShieldCheck, Star } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { formatDate, ghanaCardSchema, type VerificationDto } from '@civiclens/shared'
import { Button } from '@/components/ui/Button'
import { QueryView } from '@/components/ui/Feedback'
import { TextField } from '@/components/ui/Field'
import { FormError } from '@/components/ui/FormError'
import { Section } from '@/components/ui/Layout'
import { Notice } from '@/components/ui/Notice'
import { DetailSkeleton } from '@/components/ui/Skeleton'
import { useSubmitCard, useVerification } from '@/features/profile/api'
import { showErrors } from '@/hooks/formErrors'
import { useUser } from '@/hooks/useSession'
import { toast } from '@/store/toasts'
import { SettingsPage } from './SettingsLayout'

const BENEFITS = [
  { icon: BadgeCheck, text: 'Verified badge on your profile' },
  { icon: Star, text: 'Bonus points and an exclusive badge' },
  { icon: ShieldCheck, text: 'Officials and neighbours see that a real person is speaking' },
]

function CardForm() {
  const submitCard = useSubmitCard()
  const form = useForm({ resolver: zodResolver(ghanaCardSchema), defaultValues: { cardNumber: '', dateOfBirth: '', phoneNumber: '' } })
  const { errors } = form.formState
  const submit = form.handleSubmit((data) =>
    submitCard.mutate(data, {
      onSuccess: () => toast.success('Your details were sent for review'),
      onError: (error) => showErrors(error, form.setError),
    }),
  )
  return (
    <Section title="Enter Your Ghana Card Details">
      <form onSubmit={(e) => void submit(e)} noValidate className="card space-y-5 p-5 sm:p-6">
        <TextField label="Ghana Card Number" icon={IdCard} placeholder="GHA-XXXXXXXXX-X" hint="Format: GHA-XXXXXXXXX-X" autoCapitalize="characters" autoComplete="off" maxLength={15} error={errors.cardNumber?.message} {...form.register('cardNumber')} />
        <TextField label="Date of Birth" type="date" icon={Calendar} autoComplete="bday" error={errors.dateOfBirth?.message} {...form.register('dateOfBirth')} />
        <TextField label="Phone Number (Optional)" type="tel" icon={Phone} autoComplete="tel" placeholder="+233 XX XXX XXXX" hint="Lets the reviewer reach you if something is unclear" error={errors.phoneNumber?.message} {...form.register('phoneNumber')} />
        <p className="text-muted text-small">
          An administrator compares your details by hand; they are not checked with the National Identification Authority. The card number is
          erased as soon as the review is finished.
        </p>
        <FormError message={errors.root?.message} />
        <Button type="submit" loading={submitCard.isPending}>
          Verify My Identity
        </Button>
      </form>
    </Section>
  )
}

function Status({ state }: { state: VerificationDto }) {
  const card = state.cardHint ? ` Card: ${state.cardHint}.` : ''
  if (state.status === 'verified') {
    return (
      <Notice role="status" tone="success" icon={BadgeCheck} className="mb-8">
        Your identity is verified{state.reviewedAt && ` since ${formatDate(state.reviewedAt)}`}.{card}
      </Notice>
    )
  }
  if (state.status === 'pending') {
    return (
      <Notice role="status" tone="warning" icon={Hourglass} className="mb-8">
        Your details are being reviewed.{card} You will be notified about the result.
      </Notice>
    )
  }
  if (state.status === 'failed') {
    return (
      <Notice role="status" tone="danger" className="mb-8">
        Your identity could not be verified{state.reason && `: ${state.reason}`}. You can send your details again.
      </Notice>
    )
  }
  return null
}

export function VerificationPage() {
  const user = useUser()
  return (
    <SettingsPage title="Identity Verification" subtitle="Show that a real person is behind your account, with your Ghana Card.">
      <QueryView query={useVerification()} skeleton={<DetailSkeleton />}>
        {(state) => (
          <>
            <Status state={state} />
            {!user.isVerified && (
              <Section title="Benefits of Verification">
                <ul className="space-y-3">
                  {BENEFITS.map(({ icon: Icon, text }) => (
                    <li key={text} className="flex items-center gap-3">
                      <Icon className="text-secondary size-4.5 shrink-0" aria-hidden />
                      {text}
                    </li>
                  ))}
                </ul>
              </Section>
            )}
            {(state.status === 'none' || state.status === 'failed') && <CardForm />}
          </>
        )}
      </QueryView>
    </SettingsPage>
  )
}
