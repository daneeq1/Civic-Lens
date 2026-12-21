import { isNativeApp, shareLinkInApp } from '@/services/native'
import { toast } from '@/store/toasts'

/** The system share sheet in the apps and where the browser has one, otherwise the clipboard. */
export async function share(title: string, text: string): Promise<void> {
  const url = location.href
  try {
    if (isNativeApp()) return await shareLinkInApp(title, text, url)
    if (typeof navigator.share === 'function') return await navigator.share({ title, text, url })
    await navigator.clipboard.writeText(`${text}\n${url}`)
    toast.success('Link copied')
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') return
    toast.error('The link could not be shared. Please copy the address of this page.')
  }
}
