import { randomUUID } from 'node:crypto'
import { mkdir, unlink, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'
import { LIMITS } from '@civiclens/shared'
import { env } from '../config/env'
import { logger } from '../config/logger'
import { badRequest } from '../utils/errors'

const AVATAR_SIZE = 400
const MAX_PIXELS = 50_000_000
const MAX_PARALLEL = 2
sharp.cache(false)

let running = 0
const waiting: (() => void)[] = []
/** Decoding needs far more memory than the file, so only a few photos are decoded at a time. */
async function inTurn<T>(work: () => Promise<T>): Promise<T> {
  if (running >= MAX_PARALLEL) await new Promise<void>((resolve) => waiting.push(resolve))
  else running++
  try {
    return await work()
  } finally {
    const next = waiting.shift()
    if (next) next()
    else running--
  }
}

export const imageUrl = (file: string) => `/uploads/${file}`

type Kind = 'issue' | 'avatar'

/**
 * Re-encoding proves that the upload is an image, fixes its rotation and drops
 * metadata such as the GPS position of the photographer.
 */
async function encode(data: Buffer, kind: Kind): Promise<Buffer> {
  const { imageMaxWidth: width, imageMaxHeight: height, imageQuality: quality } = LIMITS
  const box =
    kind === 'avatar'
      ? ({ width: AVATAR_SIZE, height: AVATAR_SIZE, fit: 'cover' } as const)
      : ({ width, height, fit: 'inside', withoutEnlargement: true } as const)
  try {
    return await sharp(data, { limitInputPixels: MAX_PIXELS }).rotate().resize(box).jpeg({ quality }).toBuffer()
  } catch (error) {
    logger.info({ err: error }, 'Rejected an unreadable image')
    throw badRequest('One of the photos could not be read. Please choose another one.')
  }
}

export async function saveImages(files: readonly Buffer[], kind: Kind): Promise<string[]> {
  const images: Buffer[] = []
  for (const file of files) images.push(await inTurn(() => encode(file, kind)))
  await mkdir(env.UPLOAD_DIR, { recursive: true })
  return Promise.all(
    images.map(async (image) => {
      const name = `${kind}-${randomUUID()}.jpg`
      await writeFile(join(env.UPLOAD_DIR, name), image)
      return name
    }),
  )
}

/** The database row is already gone, so a leftover file is logged rather than fatal. */
export async function deleteImages(files: readonly string[]): Promise<void> {
  const results = await Promise.allSettled(files.map((f) => unlink(join(env.UPLOAD_DIR, f))))
  results.forEach((r, i) => {
    if (r.status === 'rejected') logger.warn({ err: r.reason, file: files[i] }, 'Could not delete an image file')
  })
}

/** Re-encodes one photo without saving it, for callers that store files elsewhere. */
export const cleanPhoto = (data: Buffer): Promise<Buffer> => inTurn(() => encode(data, 'issue'))
