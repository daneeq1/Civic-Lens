import { z } from 'zod'
import { isWithinGhana } from '@civiclens/shared'
import { env } from '../../config/env'
import { logger } from '../../config/logger'

const TIMEOUT_MS = 5000
const answer = z.object({
  display_name: z.string().optional(),
  address: z.record(z.string(), z.string()).optional(),
})
export interface Place {
  address: string | null
  district: string | null
}
const UNKNOWN: Place = { address: null, district: null }

/** Optional: without GEOCODER_URL people type the address themselves. */
export async function reverseGeocode(latitude: number, longitude: number): Promise<Place> {
  if (!env.GEOCODER_URL || !isWithinGhana(latitude, longitude)) return UNKNOWN
  const url = new URL('reverse', env.GEOCODER_URL.endsWith('/') ? env.GEOCODER_URL : `${env.GEOCODER_URL}/`)
  url.search = new URLSearchParams({ format: 'jsonv2', lat: String(latitude), lon: String(longitude) }).toString()
  try {
    const response = await fetch(url, {
      headers: { 'user-agent': env.GEOCODER_USER_AGENT },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!response.ok) throw new Error(`Geocoder answered ${response.status}`)
    const { display_name, address } = answer.parse(await response.json())
    return { address: display_name?.slice(0, 300) ?? null, district: address?.county ?? address?.city ?? null }
  } catch (error) {
    logger.warn({ err: error }, 'Reverse geocoding failed')
    return UNKNOWN
  }
}
