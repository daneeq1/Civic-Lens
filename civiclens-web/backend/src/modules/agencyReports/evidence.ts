import { randomUUID } from 'node:crypto'
import { mkdir, open, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { RequestHandler } from 'express'
import multer, { MulterError } from 'multer'
import { EVIDENCE_LIMITS, EVIDENCE_MAX_MB, evidenceKindOf, type EvidenceKind } from '@civiclens/shared'
import { env } from '../../config/env'
import { logger } from '../../config/logger'
import { cleanPhoto } from '../../services/images'
import { badRequest } from '../../utils/errors'

const MB = 1024 * 1024
const INCOMING = join(env.EVIDENCE_DIR, 'incoming')
/** Finished files only; uploads in progress stay in INCOMING. */
export const EVIDENCE_ROOT = join(env.EVIDENCE_DIR, 'files')
const TYPES_MESSAGE = 'Please choose photos (JPEG, PNG, WebP), PDF documents or MP4, MOV or WebM videos'

const MESSAGES: Record<string, string> = {
  LIMIT_FILE_SIZE: `Each file must be smaller than ${EVIDENCE_LIMITS.maxVideoMB} MB`,
  LIMIT_FILE_COUNT: `You can add up to ${EVIDENCE_LIMITS.maxFiles} files`,
  LIMIT_UNEXPECTED_FILE: `You can add up to ${EVIDENCE_LIMITS.maxFiles} files`,
}

/** Files go to disk, not memory: two 50 MB videos per report would crowd the server's memory. */
const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, done) => {
      mkdir(INCOMING, { recursive: true }).then(() => done(null, INCOMING), (error: Error) => done(error, INCOMING))
    },
    filename: (_req, _file, done) => done(null, randomUUID()),
  }),
  limits: {
    fileSize: EVIDENCE_LIMITS.maxVideoMB * MB,
    files: EVIDENCE_LIMITS.maxFiles,
    fields: 20,
    fieldSize: 20_000,
  },
  fileFilter: (_req, file, done) => {
    if (evidenceKindOf(file.mimetype)) done(null, true)
    else done(badRequest(TYPES_MESSAGE))
  },
}).array('evidence', EVIDENCE_LIMITS.maxFiles)

export const evidenceUpload: RequestHandler = (req, res, next) => {
  upload(req, res, (error: unknown) => {
    if (error instanceof MulterError) return next(badRequest(MESSAGES[error.code] ?? 'The upload was not accepted'))
    next(error)
  })
}

export interface IncomingFile {
  path: string
  mimetype: string
  size: number
}

export interface StoredEvidence {
  kind: EvidenceKind
  mimeType: string
  size: number
  file: string
}

const EXTENSIONS: Record<string, string> = {
  'application/pdf': 'pdf',
  'video/mp4': 'mp4',
  'video/quicktime': 'mov',
  'video/webm': 'webm',
}

async function head(path: string): Promise<Buffer> {
  const handle = await open(path, 'r')
  try {
    const buffer = Buffer.alloc(16)
    const { bytesRead } = await handle.read(buffer, 0, 16, 0)
    return buffer.subarray(0, bytesRead)
  } finally {
    await handle.close()
  }
}

/** The browser's type is only a claim; the first bytes show what the file really is. */
function looksLike(mimeType: string, start: Buffer): boolean {
  switch (mimeType) {
    case 'application/pdf':
      return start.subarray(0, 5).toString('latin1') === '%PDF-'
    case 'video/webm':
      return start.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]))
    case 'video/mp4':
    case 'video/quicktime':
      return start.subarray(4, 8).toString('latin1') === 'ftyp'
    default:
      return false
  }
}

/** Checks every file before any is kept, so a bad file rejects the whole report. */
export function checkEvidence(files: readonly IncomingFile[]): void {
  const videos = files.filter((f) => evidenceKindOf(f.mimetype) === 'video').length
  if (videos > EVIDENCE_LIMITS.maxVideos) throw badRequest(`You can add up to ${EVIDENCE_LIMITS.maxVideos} videos`)
  for (const file of files) {
    const kind = evidenceKindOf(file.mimetype)
    if (!kind) throw badRequest(TYPES_MESSAGE)
    if (file.size > EVIDENCE_MAX_MB[kind] * MB) {
      throw badRequest(`Each ${kind} must be smaller than ${EVIDENCE_MAX_MB[kind]} MB`)
    }
  }
}

async function storeOne(file: IncomingFile): Promise<StoredEvidence> {
  const kind = evidenceKindOf(file.mimetype)!
  if (kind === 'photo') {
    // Re-encoding drops metadata such as the GPS position and proves that it is an image.
    const image = await cleanPhoto(await readFile(file.path))
    const name = `${randomUUID()}.jpg`
    await writeFile(join(EVIDENCE_ROOT, name), image, { mode: 0o600 })
    return { kind, mimeType: 'image/jpeg', size: image.length, file: name }
  }
  if (!looksLike(file.mimetype, await head(file.path))) {
    throw badRequest(kind === 'video' ? 'One of the videos could not be read' : 'One of the documents is not a PDF')
  }
  const name = `${randomUUID()}.${EXTENSIONS[file.mimetype]}`
  await rename(file.path, join(EVIDENCE_ROOT, name))
  return { kind, mimeType: file.mimetype, size: file.size, file: name }
}

/** Stores all files or none. */
export async function storeEvidence(files: readonly IncomingFile[]): Promise<StoredEvidence[]> {
  checkEvidence(files)
  const stored: StoredEvidence[] = []
  await mkdir(EVIDENCE_ROOT, { recursive: true, mode: 0o700 })
  try {
    for (const file of files) stored.push(await storeOne(file))
    return stored
  } catch (error) {
    await deleteEvidence(stored.map((s) => s.file))
    throw error
  }
}

/** Upload leftovers: whatever happened, the incoming copies go. */
export async function discardIncoming(files: readonly IncomingFile[]): Promise<void> {
  await Promise.all(files.map((f) => rm(f.path, { force: true })))
}

export async function deleteEvidence(files: readonly string[]): Promise<void> {
  const results = await Promise.allSettled(files.map((f) => rm(join(EVIDENCE_ROOT, f), { force: true })))
  results.forEach((r, i) => {
    if (r.status === 'rejected') logger.warn({ err: r.reason, file: files[i] }, 'Could not delete an evidence file')
  })
}

