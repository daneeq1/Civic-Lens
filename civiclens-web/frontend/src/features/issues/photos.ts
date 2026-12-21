import { LIMITS } from '@civiclens/shared'

export const MAX_BYTES = LIMITS.maxImageSizeMB * 1024 * 1024

/** The size and quality the original image picker used. Also saves mobile data. */
export async function shrinkPhoto(file: File): Promise<File> {
  // Formats this browser cannot show (HEIC outside Safari) are converted by the server.
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => null)
  if (!bitmap) return file
  const scale = Math.min(1, LIMITS.imageMaxWidth / bitmap.width, LIMITS.imageMaxHeight / bitmap.height)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const context = canvas.getContext('2d')
  if (!context) return file
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', LIMITS.imageQuality / 100))
  return blob && blob.size < file.size ? new File([blob], 'photo.jpg', { type: 'image/jpeg' }) : file
}
