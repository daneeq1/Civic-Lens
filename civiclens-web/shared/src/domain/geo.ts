/** Ported from lib/core/data/ghana_constituencies.dart. */
import regionsJson from '../data/regions.json'

export interface Constituency {
  name: string
  mp: string
  party: string
}
export interface Region {
  name: string
  latitude: number
  longitude: number
  zoom: number
  constituencies: Constituency[]
}

export const REGIONS: readonly Region[] = regionsJson
export const REGION_NAMES: readonly string[] = REGIONS.map((r) => r.name)
/** "Greater Accra" style names, used by citizen and regional minister sign-up. */
export const SHORT_REGION_NAMES: readonly string[] = REGION_NAMES.map(shortRegionName)
export const ALL_CONSTITUENCIES: readonly Constituency[] = REGIONS.flatMap((r) => r.constituencies)

const byName = new Map(ALL_CONSTITUENCIES.map((c) => [c.name, c]))
const regionByConstituency = new Map(
  REGIONS.flatMap((r) => r.constituencies.map((c) => [c.name, r.name] as const)),
)

export function shortRegionName(region: string): string {
  return region.replaceAll(' Region', '')
}

/**
 * The Flutter app stored regions both as "Ashanti" (sign-up) and "Ashanti Region"
 * (issues), so comparisons silently failed. The server stores this one form.
 */
export function normalizeRegion(region: string | null | undefined): string | null {
  const short = region?.trim().toLowerCase().replace(/ region$/, '')
  if (!short) return null
  return REGION_NAMES.find((r) => shortRegionName(r).toLowerCase() === short) ?? null
}

export function getRegion(name: string | null | undefined): Region | undefined {
  const normalized = normalizeRegion(name)
  return REGIONS.find((r) => r.name === normalized)
}

export function getConstituency(name: string): Constituency | undefined {
  return byName.get(name)
}

export function getRegionForConstituency(name: string): string | null {
  return regionByConstituency.get(name) ?? null
}

export function getConstituencyWithMP(
  name: string,
): { constituency: string; mp: string; party: string } | null {
  const c = byName.get(name)
  if (!c || c.mp.trim() === '') return null
  return { constituency: c.name, mp: c.mp, party: c.party }
}

export function searchConstituencies(query: string): Constituency[] {
  const q = query.toLowerCase()
  return ALL_CONSTITUENCIES.filter((c) => c.name.toLowerCase().includes(q))
}

export function searchMPs(query: string): Constituency[] {
  const q = query.toLowerCase()
  return ALL_CONSTITUENCIES.filter((c) => c.mp.trim() !== '' && c.mp.toLowerCase().includes(q))
}

export function partySeatCounts(): Record<string, number> {
  return ALL_CONSTITUENCIES.reduce<Record<string, number>>(
    (acc, c) => ({ ...acc, [c.party]: (acc[c.party] ?? 0) + 1 }),
    {},
  )
}

/**
 * Comparison key for free-text assembly names: "Accra Metropolitan",
 * "Accra Metro" and "accra" must all match.
 */
export function districtKey(name: string | null | undefined): string | null {
  const key = (name ?? '')
    .toLowerCase()
    .replace(/\b(metropolitan|metropolis|metro|municipality|municipal|district|assembly|mmda)\b/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
  return key === '' ? null : key
}
