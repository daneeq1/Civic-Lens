import { Camera, Images, X } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import { LIMITS } from '@civiclens/shared'
import { Button } from '@/components/ui/Button'
import { toast } from '@/store/toasts'
import { MAX_BYTES, shrinkPhoto } from './photos'

const ACCEPT = 'image/jpeg,image/png,image/webp,image/heic,image/heif,image/avif'
const MAX = LIMITS.maxImagesPerIssue

function Preview({ file, index, onRemove }: { file: File; index: number; onRemove: () => void }) {
  const show = useCallback(
    (image: HTMLImageElement) => {
      const url = URL.createObjectURL(file)
      image.src = url
      return () => URL.revokeObjectURL(url)
    },
    [file],
  )
  return (
    <li className="rounded-control relative size-24 overflow-hidden bg-sunken">
      <img ref={show} alt={`Chosen photo ${index + 1}`} width={96} height={96} className="size-full object-cover text-caption" />
      <button type="button" aria-label={`Remove photo ${index + 1}`} onClick={onRemove} className="absolute top-0 right-0 grid size-11 place-items-start justify-items-end p-1.5">
        <span className="grid size-6 place-items-center rounded-full bg-black/75 text-white">
          <X className="size-4" aria-hidden />
        </span>
      </button>
    </li>
  )
}

export function PhotoPicker({ photos, onChange }: { photos: File[]; onChange: (photos: File[]) => void }) {
  const camera = useRef<HTMLInputElement>(null)
  const gallery = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const add = async (input: HTMLInputElement) => {
    const chosen = [...(input.files ?? [])]
    input.value = ''
    const room = MAX - photos.length
    if (chosen.length > room) toast.info(`You can add up to ${MAX} photos.`)
    setBusy(true)
    const shrunk = await Promise.all(chosen.slice(0, room).map(shrinkPhoto))
    setBusy(false)
    const fitting = shrunk.filter((f) => f.size <= MAX_BYTES)
    if (fitting.length < shrunk.length) toast.error(`Photos can be at most ${LIMITS.maxImageSizeMB} MB.`)
    onChange([...photos, ...fitting])
  }
  const full = photos.length >= MAX
  return (
    <fieldset>
      <legend className="text-small font-medium">Photos (Optional)</legend>
      <p className="text-muted mb-3 text-caption">Add up to {MAX} photos to help describe the issue</p>
      {photos.length > 0 && (
        <ul className="mb-3 flex flex-wrap gap-2">
          {photos.map((file, i) => (
            <Preview key={`${i}-${file.name}-${file.size}-${file.lastModified}`} file={file} index={i} onRemove={() => onChange(photos.filter((_, j) => j !== i))} />
          ))}
        </ul>
      )}
      {/* "capture" opens the camera on phones; computers show the file chooser. */}
      <input ref={camera} type="file" accept={ACCEPT} capture="environment" hidden aria-label="Take a photo" onChange={(e) => void add(e.target)} />
      <input ref={gallery} type="file" accept={ACCEPT} multiple hidden aria-label="Choose photos" onChange={(e) => void add(e.target)} />
      <div className="flex gap-3">
        <Button variant="outline" icon={Camera} aria-disabled={full} loading={busy} onClick={() => camera.current?.click()}>
          Camera
        </Button>
        <Button variant="outline" icon={Images} aria-disabled={full} loading={busy} onClick={() => gallery.current?.click()}>
          Gallery
        </Button>
      </div>
    </fieldset>
  )
}
