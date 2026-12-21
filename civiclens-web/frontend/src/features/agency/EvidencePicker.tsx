import { Camera, FileText, Film, Image, Paperclip, X, type LucideIcon } from 'lucide-react'
import { useRef, useState } from 'react'
import { EVIDENCE_ACCEPT, EVIDENCE_LIMITS, EVIDENCE_MAX_MB, evidenceKindOf, type EvidenceKind } from '@civiclens/shared'
import { Button } from '@/components/ui/Button'
import { shrinkPhoto } from '@/features/issues/photos'
import { formatBytes } from './meta'

const MB = 1024 * 1024
const KIND_ICONS: Record<EvidenceKind, LucideIcon> = { photo: Image, video: Film, document: FileText }
const KIND_NAMES: Record<EvidenceKind, string> = { photo: 'photo', video: 'video', document: 'PDF' }

interface Sorted {
  accepted: File[]
  problems: string[]
}

/** The same limits as the server, checked here so nobody waits for an upload that will be refused. */
function sortFiles(current: readonly File[], chosen: readonly File[]): Sorted {
  const accepted: File[] = []
  const problems: string[] = []
  let videos = current.filter((f) => evidenceKindOf(f.type) === 'video').length
  for (const file of chosen) {
    const kind = evidenceKindOf(file.type)
    if (!kind) problems.push(`${file.name}: please choose photos, PDF documents or MP4, MOV or WebM videos.`)
    else if (current.length + accepted.length >= EVIDENCE_LIMITS.maxFiles) problems.push(`You can add up to ${EVIDENCE_LIMITS.maxFiles} files.`)
    else if (kind === 'video' && videos >= EVIDENCE_LIMITS.maxVideos) problems.push(`You can add up to ${EVIDENCE_LIMITS.maxVideos} videos.`)
    else if (file.size > EVIDENCE_MAX_MB[kind] * MB) problems.push(`${file.name}: a ${KIND_NAMES[kind]} can be at most ${EVIDENCE_MAX_MB[kind]} MB.`)
    else {
      accepted.push(file)
      if (kind === 'video') videos++
    }
  }
  return { accepted, problems: [...new Set(problems)] }
}

function Chosen({ file, onRemove }: { file: File; onRemove: () => void }) {
  const kind = evidenceKindOf(file.type) ?? 'document'
  const Icon = KIND_ICONS[kind]
  return (
    <li className="border-line flex min-h-12 items-center gap-3 rounded-control border bg-surface py-1 pr-1 pl-3">
      <Icon className="text-muted size-4.5 shrink-0" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-small font-medium">{file.name}</span>
        <span className="text-muted block text-caption">{formatBytes(file.size)}</span>
      </span>
      <button type="button" aria-label={`Remove ${file.name}`} onClick={onRemove} className="hover:bg-hover grid size-10 place-items-center rounded-control">
        <X className="size-4.5" aria-hidden />
      </button>
    </li>
  )
}

export function EvidencePicker({ files, onChange }: { files: File[]; onChange: (files: File[]) => void }) {
  const camera = useRef<HTMLInputElement>(null)
  const chooser = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [problems, setProblems] = useState<string[]>([])
  const add = async (input: HTMLInputElement) => {
    const chosen = [...(input.files ?? [])]
    input.value = ''
    setBusy(true)
    // Photos are made smaller first, as for issue reports; the server cleans them again.
    const prepared = await Promise.all(chosen.map((f) => (evidenceKindOf(f.type) === 'photo' ? shrinkPhoto(f) : f)))
    setBusy(false)
    const { accepted, problems: found } = sortFiles(files, prepared)
    setProblems(found)
    if (accepted.length > 0) onChange([...files, ...accepted])
  }
  const full = files.length >= EVIDENCE_LIMITS.maxFiles
  return (
    <fieldset>
      <legend className="text-small font-medium">Evidence (optional)</legend>
      <p className="text-muted mb-3 text-caption">
        Photos ({EVIDENCE_LIMITS.maxPhotoMB} MB), PDF documents ({EVIDENCE_LIMITS.maxDocumentMB} MB) and at most {EVIDENCE_LIMITS.maxVideos} short
        videos ({EVIDENCE_LIMITS.maxVideoMB} MB each); {EVIDENCE_LIMITS.maxFiles} files in all. Only you and the officers handling the report can open them.
      </p>
      {files.length > 0 && (
        <ul className="mb-3 grid gap-2 sm:grid-cols-2">
          {files.map((file, i) => (
            <Chosen key={`${i}-${file.name}-${file.size}`} file={file} onRemove={() => onChange(files.filter((_, j) => j !== i))} />
          ))}
        </ul>
      )}
      {problems.length > 0 && (
        <div role="alert" className="text-danger mb-3 space-y-1 text-caption font-medium">
          {problems.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      )}
      <input ref={camera} type="file" accept="image/*,video/*" capture="environment" hidden aria-label="Take a photo or video" onChange={(e) => void add(e.target)} />
      <input ref={chooser} type="file" accept={EVIDENCE_ACCEPT} multiple hidden aria-label="Add evidence files" onChange={(e) => void add(e.target)} />
      <div className="flex flex-wrap gap-3">
        <Button variant="outline" icon={Camera} aria-disabled={full} loading={busy} onClick={() => !full && camera.current?.click()}>
          Camera
        </Button>
        <Button variant="outline" icon={Paperclip} aria-disabled={full} loading={busy} onClick={() => !full && chooser.current?.click()}>
          Add files
        </Button>
      </div>
    </fieldset>
  )
}
