import type { ApiResponse, PageMeta } from '@civiclens/shared'
import { isNativeApp, shareFileInApp } from './native'

const ORIGIN = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')
const BASE = `${ORIGIN}/api/v1`

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fields: Record<string, string> = {},
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export interface Paged<T> {
  items: T[]
  meta: PageMeta
}
export type Query = Record<string, string | number | boolean | undefined>
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export const assetUrl = (path: string) => `${ORIGIN}${path}`

function urlFor(path: string, query: Query = {}): string {
  const entries = Object.entries(query).filter(([, v]) => v !== undefined && v !== '')
  const search = new URLSearchParams(entries.map(([k, v]) => [k, String(v)])).toString()
  return `${BASE}${path}${search ? `?${search}` : ''}`
}

async function send(method: Method, url: string, body?: unknown): Promise<Response> {
  const isForm = body instanceof FormData
  try {
    return await fetch(url, {
      method,
      credentials: 'include',
      headers: {
        'X-Requested-With': 'CivicLens',
        ...(body !== undefined && !isForm && { 'Content-Type': 'application/json' }),
      },
      ...(body !== undefined && { body: isForm ? body : JSON.stringify(body) }),
    })
  } catch {
    throw new ApiError(0, 'NETWORK', 'Please check your internet connection')
  }
}

async function read<T>(response: Response): Promise<{ data: T; meta?: PageMeta }> {
  const json = (await response.json().catch(() => null)) as ApiResponse<T> | null
  if (json?.success) return json
  const error = json?.error
  throw new ApiError(
    response.status,
    error?.code ?? 'UNKNOWN',
    error?.message ?? 'Something went wrong. Please try again.',
    error?.fields,
  )
}

const call = async <T>(method: Method, path: string, body?: unknown, query?: Query) =>
  (await read<T>(await send(method, urlFor(path, query), body))).data

export const api = {
  get: <T>(path: string, query?: Query) => call<T>('GET', path, undefined, query),
  post: <T = null>(path: string, body?: unknown) => call<T>('POST', path, body),
  put: <T>(path: string, body: unknown) => call<T>('PUT', path, body),
  patch: <T>(path: string, body: unknown) => call<T>('PATCH', path, body),
  delete: <T = null>(path: string, body?: unknown) => call<T>('DELETE', path, body),
  async page<T>(path: string, query?: Query): Promise<Paged<T>> {
    const { data, meta } = await read<T[]>(await send('GET', urlFor(path, query)))
    // The last entry of the last page was deleted, or the address is old: show the new last page.
    if (meta && data.length === 0 && meta.pages > 0 && meta.page > meta.pages) return api.page<T>(path, { ...query, page: meta.pages })
    return { items: data, meta: meta ?? { total: data.length, page: 1, limit: data.length, pages: 1 } }
  },
  /** Fetches first, so that a failure becomes a message instead of a broken file. */
  async download(path: string, query?: Query): Promise<void> {
    const response = await send('GET', urlFor(path, query))
    if (!response.ok) await read(response)
    const name = /filename="?([^";]+)/.exec(response.headers.get('Content-Disposition') ?? '')?.[1] ?? 'civiclens'
    const blob = await response.blob()
    if (isNativeApp()) return saveInApp(name, blob)
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = name
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
  },
}

/** The apps cannot save a download, so the file goes to the share sheet ("Save to Files", Drive, e-mail). */
async function saveInApp(name: string, blob: Blob): Promise<void> {
  try {
    await shareFileInApp(name, blob)
  } catch {
    throw new ApiError(0, 'SHARE', 'The file could not be shared. Please try again.')
  }
}

export const errorMessage = (error: unknown): string =>
  error instanceof ApiError ? error.message : 'Something went wrong. Please try again.'
