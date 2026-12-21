import { zodResolver } from '@hookform/resolvers/zod'
import { MessageSquare, Send } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useForm } from 'react-hook-form'
import {
  SERVICE_STATUSES, SERVICE_STATUS_LABELS, formatDate, formatDateTime, serviceMessageSchema, updateServiceRequestSchema, type ServiceRequestDto,
} from '@civiclens/shared'
import { Button } from '@/components/ui/Button'
import { QueryView } from '@/components/ui/Feedback'
import { Facts } from '@/components/ui/Layout'
import { DetailSkeleton } from '@/components/ui/Skeleton'
import { SelectField, TextArea, TextField } from '@/components/ui/Field'
import { FormError } from '@/components/ui/FormError'
import { Modal } from '@/components/ui/Modal'
import { showErrors } from '@/hooks/formErrors'
import { errorMessage } from '@/services/api'
import { toast } from '@/store/toasts'
import { useRequest, useSendMessage, useUpdateRequest } from './api'
import { RequestStatus } from './RequestCard'
import { Steps } from './Steps'

function StaffForm({ request }: { request: ServiceRequestDto }) {
  const update = useUpdateRequest(request.id)
  const form = useForm({
    resolver: zodResolver(updateServiceRequestSchema),
    values: {
      status: request.status,
      assignedTo: request.assignedTo ?? '',
      estimatedCompletion: request.estimatedCompletion?.slice(0, 10) ?? '',
      note: '',
    },
  })
  const { errors } = form.formState
  const submit = form.handleSubmit((data) =>
    update.mutate(data, {
      onSuccess: () => {
        form.setValue('note', '')
        toast.success('Request updated')
      },
      onError: (error) => showErrors(error, form.setError),
    }),
  )
  return (
    <form onSubmit={(e) => void submit(e)} noValidate className="border-secondary/50 space-y-4 rounded-card border p-4">
      <h3 className="font-semibold">Process request</h3>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SelectField label="Status" error={errors.status?.message} {...form.register('status')}>
          {SERVICE_STATUSES.map((s) => (
            <option key={s} value={s}>
              {SERVICE_STATUS_LABELS[s]}
            </option>
          ))}
        </SelectField>
        <TextField label="Est. completion" type="date" error={errors.estimatedCompletion?.message} {...form.register('estimatedCompletion')} />
      </div>
      <TextField label="Assigned to" error={errors.assignedTo?.message} {...form.register('assignedTo')} />
      <TextArea label="Note to the requester (optional)" rows={2} error={errors.note?.message} {...form.register('note')} />
      <FormError message={errors.root?.message} />
      <Button type="submit" size="sm" loading={update.isPending}>
        Update
      </Button>
    </form>
  )
}

function MessageForm({ id }: { id: string }) {
  const send = useSendMessage(id)
  const [message, setMessage] = useState('')
  const [error, setError] = useState<string>()
  const submit = (event: FormEvent) => {
    event.preventDefault()
    const result = serviceMessageSchema.safeParse({ message })
    if (!result.success) return setError(result.error.issues[0]?.message)
    send.mutate(result.data.message, { onSuccess: () => setMessage(''), onError: (e) => setError(errorMessage(e)) })
  }
  return (
    <form onSubmit={submit} className="space-y-2">
      <TextArea
        label="Contact"
        placeholder="Write a message about this request"
        rows={2}
        maxLength={1000}
        value={message}
        error={error}
        onChange={(e) => {
          setMessage(e.target.value)
          setError(undefined)
        }}
      />
      <Button type="submit" size="sm" variant="outline" icon={Send} loading={send.isPending}>
        Send message
      </Button>
    </form>
  )
}

function Timeline({ request }: { request: ServiceRequestDto }) {
  return (
    <section>
      <h3 className="mb-3 font-semibold">Status Timeline</h3>
      <ol className="border-line ml-1.5 space-y-5 border-l-2 pl-5">
        {request.events.map((e) => (
          <li key={e.id} className="relative text-small">
            <span aria-hidden className="bg-primary absolute top-1 -left-[27px] ring-raised size-3 rounded-full ring-4" />
            <p className="flex items-center gap-1.5 font-medium">
              {e.kind === 'message' ? (
                <>
                  <MessageSquare className="size-4" aria-hidden /> Message
                </>
              ) : e.status ? (
                SERVICE_STATUS_LABELS[e.status]
              ) : (
                'Updated'
              )}
            </p>
            {e.message && <p className="break-words whitespace-pre-line">{e.message}</p>}
            <p className="text-muted text-caption">
              {e.byName} · {formatDateTime(e.createdAt)}
            </p>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Detail({ request: r, staff }: { request: ServiceRequestDto; staff: boolean }) {
  const rows: [string, string | null][] = [
    ['Type', r.type],
    ['Submitted', formatDate(r.createdAt)],
    ['Department', r.department],
    ['Assigned To', r.assignedTo ?? 'Not assigned yet'],
    ['Est. Completion', r.estimatedCompletion ? formatDate(r.estimatedCompletion) : 'Not set'],
    ['Requested by', staff ? r.requesterName : null],
  ]
  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-section font-semibold">{r.title}</h3>
          <RequestStatus status={r.status} />
        </div>
        <p className="text-muted text-small">Tracking ID: {r.trackingCode}</p>
        <p className="text-ink-2 mt-3 break-words whitespace-pre-line">{r.description}</p>
      </div>
      <Steps status={r.status} />
      {staff && <StaffForm request={r} />}
      <Timeline request={r} />
      <section>
        <h3 className="mb-2 font-semibold">Request Details</h3>
        <Facts items={rows} />
      </section>
      <MessageForm id={r.id} />
    </div>
  )
}

export function RequestDetail({ id, staff = false, onClose }: { id: string; staff?: boolean; onClose: () => void }) {
  return (
    <Modal title="Service Request" onClose={onClose}>
      <QueryView query={useRequest(id)} skeleton={<DetailSkeleton />}>{(r) => <Detail request={r} staff={staff} />}</QueryView>
    </Modal>
  )
}
