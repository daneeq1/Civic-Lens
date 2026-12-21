import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes } from 'node:crypto'
import { hash, verify } from '@node-rs/argon2'
import { env } from '../config/env'

// OWASP's recommended argon2id minimum (19 MiB, 2 passes).
const ARGON = { memoryCost: 19_456, timeCost: 2, parallelism: 1 }

export const hashPassword = (password: string) => hash(password, ARGON)

let decoy: Promise<string> | undefined
/** Takes equally long when there is no account, so timing does not reveal which e-mails exist. */
export async function verifyPassword(stored: string | null | undefined, password: string): Promise<boolean> {
  decoy ??= hashPassword(randomBytes(16).toString('hex'))
  const matches = await verify(stored ?? (await decoy), password)
  return matches && !!stored
}

export const newToken = () => randomBytes(32).toString('base64url')
export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

const masterKey = Buffer.from(env.ENCRYPTION_KEY, 'hex')
const derive = (purpose: string) => createHmac('sha256', masterKey).update(purpose).digest()
const encryptionKey = derive('encrypt')
const indexKey = derive('index')

export function encrypt(plain: string): string {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', encryptionKey, iv)
  const body = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()])
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64')
}

export function decrypt(encoded: string): string {
  const data = Buffer.from(encoded, 'base64')
  const decipher = createDecipheriv('aes-256-gcm', encryptionKey, data.subarray(0, 12))
  decipher.setAuthTag(data.subarray(12, 28))
  return Buffer.concat([decipher.update(data.subarray(28)), decipher.final()]).toString('utf8')
}

/** Equal inputs give equal hashes, but they cannot be guessed without the key. */
export const keyedHash = (value: string) => createHmac('sha256', indexKey).update(value).digest('hex')
