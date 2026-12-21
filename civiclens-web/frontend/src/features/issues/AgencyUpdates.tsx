import { zodResolver } from '@hookform/resolvers/zod'
import { CalendarClock, Mail, Pencil, Phone, Plus, Trash2, UserRound } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { AGENCY_STATUSES, agencyStatusMeta, agencyUpdateSchema, formatDate, timeAgo, type AgencyUpdateDto } from '@civiclens/shared'
import { Button, IconButton } from '@/components/ui/Button'
import { SelectField, TextArea, TextField } from '@/components/ui/Field'
import { FormError } from '@/components/ui/FormError'
import { Badge } from '@/components/ui/Badge'
import { Section } from '@/components/ui/Layout'
import { Progress } from '@/components/ui/Track'
import { Confirm, Modal } from '@/components/ui/Modal'
import { showErrors } from '@/hooks/formErrors'
import { toast } from '@/store/toasts'
import { useDeleteAgencyUpdate, useSaveAgencyUpdate } from './api'

const PERCENT_STEPS = Array.from({ length: 21 }, (_, i) => i * 5)

function UpdateForm({ issueId, update, onClose }: { issueId: string; update: AgencyUpdateDto | null; onClose: () => void }) {
  const save = useSaveAgencyUpdate(issueId)
  const form = useForm({
    resolver: zodResolver(agencyUpdateSchema),
    defaultValues: {
      agencyName: update?.agencyName ?? '',
      status: update?.status ?? 'received',
      message: update?.message ?? '',
      contactPerson: update?.contactPerson ?? '',
      contactPhone: update?.contactPhone ?? '',
      contactEmail: update?.contactEmail ?? '',
      completion: String(update?.completion ?? 0),
      estimatedCompletionDate: update?.estimatedCompletionDate?.slice(0, 10) ?? '',
    },
  })
  const { errors } = form.formState
  const submit = form.handleSubmit((data) =>
    save.mutate(
      { ...(update && { id: update.id }), data },
      {
        onSuccess: () => {
          toast.success('Progress update saved')
          onClose()
        },
        onError: (error) => showErrors(error, form.setError),
      },
    ),
  )
  return (
    <Modal title={update ? 'Edit Progress Update' : 'Add Progress Update'} onClose={onClose}>
      <form onSubmit={(e) => void submit(e)} noValidate className="space-y-4">
        <TextField data-autofocus label="Agency *" error={errors.agencyName?.message} {...form.register('agencyName')} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SelectField label="Status *" error={errors.status?.message} {...form.register('status')}>
            {AGENCY_STATUSES.map((s) => (
              <option key={s} value={s}>
                {agencyStatusMeta(s).label}
              </option>
            ))}
          </SelectField>
          <SelectField label="Completion" error={errors.completion?.message} {...form.register('completion')}>
            {PERCENT_STEPS.map((p) => (
              <option key={p} value={p / 100}>
                {p}%
              </option>
            ))}
          </SelectField>
        </div>
        <TextArea label="Message *" error={errors.message?.message} {...form.register('message')} />
        <TextField label="Estimated completion" type="date" error={errors.estimatedCompletionDate?.message} {...form.register('estimatedCompletionDate')} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField label="Contact person" error={errors.contactPerson?.message} {...form.register('contactPerson')} />
          <TextField label="Contact phone" type="tel" error={errors.contactPhone?.message} {...form.register('contactPhone')} />
        </div>
        <TextField label="Contact email" type="email" error={errors.contactEmail?.message} {...form.register('contactEmail')} />
        <FormError message={errors.root?.message} />
        <Button type="submit" loading={save.isPending} className="w-full">
          Save
        </Button>
      </form>
    </Modal>
  )
}

function UpdateItem({ update, canManage, onEdit, onDelete }: { update: AgencyUpdateDto; canManage: boolean; onEdit: () => void; onDelete: () => void }) {
  const { label, color } = agencyStatusMeta(update.status)
  const percent = update.completion === null ? null : Math.round(update.completion * 100)
  return (
    <li className="card p-5">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold">{update.agencyName}</h3>
          <p className="text-muted text-caption">Updated {timeAgo(update.updatedAt)}</p>
        </div>
        <Badge>
          <span aria-hidden className="size-2 rounded-full" style={{ background: color }} />
          {label}
        </Badge>
        {canManage && (
          <span className="-mt-1.5 flex">
            <IconButton icon={Pencil} label="Edit update" onClick={onEdit} />
            <IconButton icon={Trash2} label="Delete update" onClick={onDelete} />
          </span>
        )}
      </div>
      <p className="text-ink-2 mt-3 whitespace-pre-line">{update.message}</p>
      {percent !== null && (
        <div className="mt-3 flex items-center gap-3 text-small font-semibold tabular-nums">
          <div className="flex-1">
            <Progress value={percent / 100} label={`${update.agencyName}: work completed`} color={color} />
          </div>
          {percent}%
        </div>
      )}
      <ul className="text-muted mt-3 flex flex-wrap gap-x-5 gap-y-1 text-small">
        {update.contactPerson && (
          <li className="flex items-center gap-1.5">
            <UserRound className="size-4" aria-hidden /> {update.contactPerson}
          </li>
        )}
        {update.contactPhone && (
          <li className="flex items-center gap-1.5">
            <Phone className="size-4" aria-hidden />
            <a href={`tel:${update.contactPhone.replace(/[^+\d]/g, '')}`} className="text-primary-ink underline underline-offset-2">
              {update.contactPhone}
            </a>
          </li>
        )}
        {update.contactEmail && (
          <li className="flex items-center gap-1.5">
            <Mail className="size-4" aria-hidden />
            <a href={`mailto:${update.contactEmail}`} className="text-primary-ink underline underline-offset-2">
              {update.contactEmail}
            </a>
          </li>
        )}
        {update.estimatedCompletionDate && (
          <li className="flex items-center gap-1.5">
            <CalendarClock className="size-4" aria-hidden /> Est. Completion: {formatDate(update.estimatedCompletionDate)}
          </li>
        )}
      </ul>
    </li>
  )
}

export function AgencyUpdates({ issueId, updates, canManage }: { issueId: string; updates: AgencyUpdateDto[]; canManage: boolean }) {
  const [editing, setEditing] = useState<AgencyUpdateDto | 'new' | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)
  const remove = useDeleteAgencyUpdate(issueId)
  if (updates.length === 0 && !canManage) return null
  return (
    <Section
      title="Agency Progress Updates"
      action={
        canManage && (
          <Button size="sm" variant="outline" icon={Plus} onClick={() => setEditing('new')}>
            Add update
          </Button>
        )
      }
    >
      {updates.length === 0 && <p className="text-muted text-small">No progress has been published yet.</p>}
      <ul className="space-y-3">
        {updates.map((u) => (
          <UpdateItem key={u.id} update={u} canManage={canManage} onEdit={() => setEditing(u)} onDelete={() => setDeleting(u.id)} />
        ))}
      </ul>
      {editing && <UpdateForm issueId={issueId} update={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
      {deleting && (
        <Confirm danger title="Delete this update?" text="Residents will no longer see it." action="Delete" loading={remove.isPending} onClose={() => setDeleting(null)} onConfirm={() => remove.mutate(deleting, { onSuccess: () => setDeleting(null) })} />
      )}
    </Section>
  )
}
