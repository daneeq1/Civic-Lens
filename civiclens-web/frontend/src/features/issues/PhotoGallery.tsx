import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { IconButton } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { assetUrl } from '@/services/api'

/** The first photo large, the others beside it. Fills the top of the card it stands in. */
export function PhotoGallery({ urls, title }: { urls: string[]; title: string }) {
  const [open, setOpen] = useState<number | null>(null)
  if (urls.length === 0) return null
  const alt = (i: number) => `Photo ${i + 1} of ${urls.length}: ${title}`
  return (
    <>
      <ul className={`grid gap-0.5 ${urls.length > 1 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-1'}`}>
        {urls.map((url, i) => (
          <li key={url} className={i === 0 ? 'col-span-full' : ''}>
            <button type="button" aria-label={`Open photo ${i + 1}`} onClick={() => setOpen(i)} className="group bg-sunken block w-full overflow-hidden focus-visible:-outline-offset-4">
              <img src={assetUrl(url)} alt={alt(i)} width={1280} height={720} className={`w-full object-cover transition-transform duration-500 ease-out-expo group-hover:scale-[1.02] ${i === 0 ? 'aspect-video max-h-104' : 'aspect-4/3'}`} />
            </button>
          </li>
        ))}
      </ul>
      {open !== null && (
        <Modal wide title={`Photo ${open + 1} of ${urls.length}`} onClose={() => setOpen(null)}>
          <img src={assetUrl(urls[open]!)} alt={alt(open)} className="bg-sunken max-h-[68vh] w-full rounded-control object-contain" />
          {urls.length > 1 && (
            <div className="mt-3 flex justify-between">
              <IconButton icon={ChevronLeft} label="Previous photo" aria-disabled={open === 0} onClick={() => setOpen(open - 1)} />
              <IconButton icon={ChevronRight} label="Next photo" aria-disabled={open === urls.length - 1} onClick={() => setOpen(open + 1)} />
            </div>
          )}
        </Modal>
      )}
    </>
  )
}
