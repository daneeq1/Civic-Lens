import multer from 'multer'
import { LIMITS } from '@civiclens/shared'
import { badRequest } from '../utils/errors'

const accepted = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'image/avif'])

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: LIMITS.maxImageSizeMB * 1024 * 1024, files: LIMITS.maxImagesPerIssue, fields: 30, fieldSize: 20_000 },
  fileFilter: (_req, file, done) => {
    if (accepted.has(file.mimetype)) done(null, true)
    else done(badRequest('Please choose JPEG, PNG or WebP photos'))
  },
})

export const issuePhotos = upload.array('images', LIMITS.maxImagesPerIssue)
export const avatarPhoto = upload.single('photo')
