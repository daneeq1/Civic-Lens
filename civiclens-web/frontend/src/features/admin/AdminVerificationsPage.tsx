import { Check, IdCard, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { formatDate, formatDateTime, type VerificationReviewDto } from '@civiclens/shared'
import { Button } from '@/components/ui/Button'
import { EmptyState, QueryView } from '@/components/ui/Feedback'
import { TextField } from '@/components/ui/Field'
import { Facts, Page, Pagination, Tabs } from '@/components/ui/Layout'
import { Confirm, Modal } from '@/components/ui/Modal'
import { useFilters } from '@/hooks/useFilters'
import { toast } from '@/store/toasts'
import { useReview, useVerifications } from './api'

const TABS = [
  { value: 'pending', label: 'To review' },
  { value: 'verified', label: 'Verified' },
  { value: 'failed', label: 'Declined' },
]

function Review({ item }: { item: VerificationReviewDto }) {
  const review = useReview()
  const [step, setStep] = useState<'approve' | 'decline' | null>(null)
  const [reason, setReason] = useState('')
  const close = () => {
    setStep(null)
    setReason('')
  }
  const decide = (decision: 'verified' | 'failed') =>
    review.mutate(
      { id: item.id, decision, ...(decision === 'failed' && { reason: reason.trim() }) },
      { onSuccess: () => toast.success(decision === 'verified' ? 'Identity verified' : 'Request declined') },
    )
  const decline = (event: FormEvent) => {
    event.preventDefault()
    decide('failed')
  }
  return (
    <div className="mt-4 flex gap-3">
      <Button size="sm" variant="secondary" icon={Check} onClick={() => setStep('approve')}>
        Verify
      </Button>
      <Button size="sm" variant="outline" icon={X} onClick={() => setStep('decline')}>
        Decline
      </Button>
      {step === 'approve' && (
        <Confirm title="Verify this identity?" text={`${item.userName} receives the verified badge. The card number is erased.`} action="Verify" loading={review.isPending} onClose={close} onConfirm={() => decide('verified')} />
      )}
      {step === 'decline' && (
        <Modal title="Decline this request" onClose={close}>
          <form onSubmit={decline} className="space-y-5">
            <TextField data-autofocus label="Reason" hint={`${item.userName} will see this. The card number is erased.`} required maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} />
            <Button type="submit" variant="danger" aria-disabled={!reason.trim()} loading={review.isPending}>
              Decline
            </Button>
          </form>
        </Modal>
      )}
    </div>
  )
}

function Card({ item }: { item: VerificationReviewDto }) {
  const facts: [string, string | null][] = [
    ['Card number', item.cardNumber ?? item.cardHint],
    ['Date of birth', item.dateOfBirth && formatDate(item.dateOfBirth.slice(0, 10))],
    ['Phone', item.phoneNumber],
    ['Sent', formatDateTime(item.submittedAt)],
    ['Reviewed', item.reviewedAt && formatDateTime(item.reviewedAt)],
    ['Reason', item.reason],
  ]
  return (
    <li className="card p-5">
      <h2 className="text-card font-semibold">{item.userName}</h2>
      <p className="text-muted text-small break-all">{item.userEmail}</p>
      <Facts className="mt-3" items={facts} />
      {item.status === 'pending' && <Review item={item} />}
    </li>
  )
}

export function AdminVerificationsPage() {
  const filters = useFilters()
  const status = filters.get('status') || 'pending'
  return (
    <Page width="wide" title="Identity Verifications" subtitle="Compare the details by hand. Card numbers are erased after the review.">
      <Tabs label="Status" tabs={TABS} value={status} onChange={(v) => filters.update({ status: v })} />
      <QueryView query={useVerifications({ status, page: filters.page })}>
        {({ items, meta }) =>
          items.length === 0 ? (
            <EmptyState icon={IdCard} title="Nothing here" message={status === 'pending' ? 'All requests have been reviewed.' : 'There are no requests with this result.'} />
          ) : (
            <>
              <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {items.map((i) => (
                  <Card key={i.id} item={i} />
                ))}
              </ul>
              <Pagination meta={meta} onPage={(p) => filters.update({ page: String(p) })} />
            </>
          )
        }
      </QueryView>
    </Page>
  )
}
