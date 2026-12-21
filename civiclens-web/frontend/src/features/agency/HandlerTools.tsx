import { zodResolver } from '@hookform/resolvers/zod'
import { EyeOff, Megaphone, ShieldAlert } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import {
  AGENCY_STATUS_LABELS, revealIdentitySchema, type AgencyReportDto, type AgencyReportStatus, type AgencyReporterDto,
} from '@civiclens/shared'
import { Button } from '@/components/ui/Button'
import { SelectField, TextArea } from '@/components/ui/Field'
import { FormError } from '@/components/ui/FormError'
import { Facts } from '@/components/ui/Layout'
import { Confirm, Modal } from '@/components/ui/Modal'
import { Notice } from '@/components/ui/Notice'
import { showErrors } from '@/hooks/formErrors'
import { toast } from '@/store/toasts'
import { errorMessage } from '@/services/api'
import { useEscalate, useReveal, useUpdateStatus } from './api'

export function ReporterCard({ report }: { report: AgencyReportDto }) {
  if (report.reporter) {
    const { name, email, phoneNumber } = report.reporter
    return <Facts items={[['Name', name], ['E-mail', email], ['Phone', phoneNumber ?? 'Not given']]} />
  }
  return (
    <Notice icon={EyeOff} title="Anonymous reporter">
      The reporter's identity is hidden. Write to them here; they are told about new messages.
    </Notice>
  )
}

interface StatusValues {
  status: AgencyReportStatus | ''
  note: string
}

export function StatusForm({ report }: { report: AgencyReportDto }) {
  const update = useUpdateStatus(report.id)
  const form = useForm<StatusValues>({ defaultValues: { status: '', note: '' } })
  const submit = form.handleSubmit(({ status, note }) => {
    if (!status) return form.setError('status', { message: 'Please choose a status' })
    if (status === 'closed' && !note.trim()) return form.setError('note', { message: 'Please tell the reporter why the report is closed' })
    update.mutate(
      { status, ...(note.trim() && { note }) },
      { onSuccess: () => (form.reset(), toast.success('Status updated')), onError: (error) => showErrors(error, form.setError) },
    )
  })
  const { errors } = form.formState
  if (report.nextStatuses.length === 0) return null
  return (
    <form onSubmit={(e) => void submit(e)} noValidate className="space-y-4">
      <SelectField label="New status" error={errors.status?.message} {...form.register('status')}>
        <option value="">Choose a status</option>
        {report.nextStatuses.map((s) => (
          <option key={s} value={s}>
            {AGENCY_STATUS_LABELS[s]}
          </option>
        ))}
      </SelectField>
      <TextArea label="Note to the reporter" hint="The reporter reads this. Needed when closing." rows={3} maxLength={1000} error={errors.note?.message} {...form.register('note')} />
      <FormError message={errors.root?.message} />
      <Button type="submit" loading={update.isPending}>
        Update status
      </Button>
    </form>
  )
}

function RevealDialog({ reportId, onClose }: { reportId: string; onClose: () => void }) {
  const reveal = useReveal(reportId)
  const form = useForm({ resolver: zodResolver(revealIdentitySchema), defaultValues: { reason: '' } })
  const submit = form.handleSubmit(({ reason }) => reveal.mutate(reason, { onError: (error) => showErrors(error, form.setError) }))
  const person: AgencyReporterDto | undefined = reveal.data
  return (
    <Modal title="Reveal the reporter" onClose={onClose}>
      {person ? (
        <div className="space-y-4">
          <Facts items={[['Name', person.name], ['E-mail', person.email], ['Phone', person.phoneNumber ?? 'Not given']]} />
          <p className="text-muted text-small">This look has been recorded in the audit log with your reason.</p>
          <Button onClick={onClose}>Close</Button>
        </div>
      ) : (
        <form onSubmit={(e) => void submit(e)} noValidate className="space-y-4">
          <Notice tone="warning" icon={ShieldAlert}>
            Only when the law requires it, such as a court order. Your name, the time and your reason are kept in the audit log.
          </Notice>
          <TextArea label="Legal reason *" rows={3} maxLength={500} error={form.formState.errors.reason?.message} {...form.register('reason')} />
          <FormError message={form.formState.errors.root?.message} />
          <Button type="submit" variant="danger" loading={reveal.isPending}>
            Reveal and record
          </Button>
        </form>
      )}
    </Modal>
  )
}

export function RevealButton({ reportId }: { reportId: string }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="outline" icon={ShieldAlert} onClick={() => setOpen(true)}>
        Reveal reporter
      </Button>
      {open && <RevealDialog reportId={reportId} onClose={() => setOpen(false)} />}
    </>
  )
}

export function EscalateButton({ reportId }: { reportId: string }) {
  const escalate = useEscalate(reportId)
  const [asking, setAsking] = useState(false)
  return (
    <>
      <Button variant="outline" icon={Megaphone} onClick={() => setAsking(true)}>
        Escalate report
      </Button>
      {asking && (
        <Confirm
          title="Escalate this report?"
          text="Administrators and the agency's officers are told that your report has waited a week without being resolved. You can do this once."
          action="Escalate"
          loading={escalate.isPending}
          onClose={() => setAsking(false)}
          onConfirm={() =>
            escalate.mutate(undefined, {
              onSuccess: () => (setAsking(false), toast.success('Report escalated')),
              onError: (error) => toast.error(errorMessage(error)),
            })
          }
        />
      )}
    </>
  )
}
