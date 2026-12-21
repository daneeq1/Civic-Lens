import { zodResolver } from '@hookform/resolvers/zod'
import { Download, FileText, Send } from 'lucide-react'
import { useForm } from 'react-hook-form'
import {
  AGENCY_STATUS_LABELS, agencyMessageSchema, type AgencyEventDto, type AgencyEvidenceDto, type AgencyMessageDto,
} from '@civiclens/shared'
import { Button } from '@/components/ui/Button'
import { TextArea } from '@/components/ui/Field'
import { showErrors } from '@/hooks/formErrors'
import { api, assetUrl } from '@/services/api'
import { toast } from '@/store/toasts'
import { useSendMessage } from './api'
import { dateTime, formatBytes } from './meta'

const EVENT_TEXT: Record<AgencyEventDto['kind'], (e: AgencyEventDto) => string> = {
  submitted: () => 'Report submitted',
  status_changed: (e) => (e.status ? `Status: ${AGENCY_STATUS_LABELS[e.status]}` : 'Status changed'),
  escalated: () => 'Escalated by the reporter',
  place_assigned: () => 'Office assigned',
}

export function Timeline({ events }: { events: AgencyEventDto[] }) {
  return (
    <ol className="border-line ml-2 space-y-5 border-l-2 pl-5">
      {events.map((e) => (
        <li key={e.id} className="relative">
          <span aria-hidden className="bg-primary ring-surface absolute top-1.5 -left-[1.6875rem] size-3 rounded-full ring-4" />
          <p className="text-small font-semibold">{EVENT_TEXT[e.kind](e)}</p>
          <p className="text-muted text-caption">
            <time dateTime={e.createdAt}>{dateTime(e.createdAt)}</time>
          </p>
          {e.note && <p className="text-ink-2 mt-1 rounded-control bg-sunken px-3 py-2 text-small whitespace-pre-wrap">{e.note}</p>}
        </li>
      ))}
    </ol>
  )
}

/** Files come from the API with the session cookie; nothing is cached by the browser. */
export function EvidenceList({ items }: { items: AgencyEvidenceDto[] }) {
  if (items.length === 0) return <p className="text-muted text-small">No files were added.</p>
  const count = { photo: 0, video: 0, document: 0 }
  const download = (item: AgencyEvidenceDto) =>
    void api.download(item.url.replace('/api/v1', '')).catch(() => toast.error('The file could not be downloaded. Please try again.'))
  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {items.map((item) => {
        const n = ++count[item.kind]
        return (
          <li key={item.id} className="border-line overflow-hidden rounded-control border bg-surface">
            {item.kind === 'photo' && (
              <img src={assetUrl(item.url)} alt={`Evidence photo ${n}`} loading="lazy" width={640} height={360} className="bg-sunken aspect-video w-full object-contain" />
            )}
            {item.kind === 'video' && (
              <video src={assetUrl(item.url)} controls preload="metadata" aria-label={`Evidence video ${n}`} className="aspect-video w-full bg-black" />
            )}
            <div className="flex items-center gap-3 p-2 pl-3">
              {item.kind === 'document' && <FileText className="text-muted size-5 shrink-0" aria-hidden />}
              <span className="text-muted min-w-0 flex-1 text-caption">{formatBytes(item.size)}</span>
              <Button size="sm" variant="ghost" icon={Download} onClick={() => download(item)}>
                {`Download ${item.kind === 'document' ? 'document' : item.kind} ${n}`}
              </Button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

function MessageForm({ reportId }: { reportId: string }) {
  const send = useSendMessage(reportId)
  const form = useForm({ resolver: zodResolver(agencyMessageSchema), defaultValues: { body: '' } })
  const submit = form.handleSubmit(({ body }) =>
    send.mutate(body, { onSuccess: () => form.reset(), onError: (error) => showErrors(error, form.setError) }),
  )
  return (
    <form onSubmit={(e) => void submit(e)} noValidate className="space-y-3">
      <TextArea label="Your message" rows={3} maxLength={2000} error={form.formState.errors.body?.message ?? form.formState.errors.root?.message} {...form.register('body')} />
      <div className="flex justify-end">
        <Button type="submit" size="sm" icon={Send} loading={send.isPending}>
          Send message
        </Button>
      </div>
    </form>
  )
}

export function Messages({ reportId, messages, hint }: { reportId: string; messages: AgencyMessageDto[]; hint: string }) {
  return (
    <div className="space-y-4">
      {messages.length === 0 ? (
        <p className="text-muted text-small">No messages yet.</p>
      ) : (
        <ul className="space-y-3">
          {messages.map((m) => (
            <li key={m.id} className={`max-w-[85%] rounded-card px-4 py-3 ${m.mine ? 'bg-primary-soft ml-auto' : 'bg-sunken'}`}>
              <p className="text-caption font-semibold">
                <span>{m.from}</span> · <time dateTime={m.createdAt} className="text-muted font-normal">{dateTime(m.createdAt)}</time>
              </p>
              <p className="mt-1 text-small whitespace-pre-wrap">{m.body}</p>
            </li>
          ))}
        </ul>
      )}
      <p className="text-muted text-caption">{hint}</p>
      <MessageForm reportId={reportId} />
    </div>
  )
}
