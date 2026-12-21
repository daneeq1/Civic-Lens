/** Ported from AppConstants in lib/config/constants/app_constants.dart. */
import cabinetJson from '../data/cabinet-ministers.json'
import regionalJson from '../data/regional-ministers.json'
import { shortRegionName } from './geo'

export interface RegionalMinister {
  name: string
  party: string
  title: string
}
export interface CabinetMinister {
  ministry: string
  name: string
  title: string
  categories: string[]
  description: string
  party?: string
}

const regional: Record<string, RegionalMinister> = regionalJson
const cabinet = Object.entries(
  cabinetJson as Record<string, Omit<CabinetMinister, 'ministry'>>,
).map(([ministry, info]): CabinetMinister => ({ ministry, ...info }))

export const MINISTRY_NAMES: readonly string[] = cabinet.map((m) => m.ministry)

/** Accepts both "Ashanti" and "Ashanti Region". */
export function getRegionalMinister(region: string | null | undefined): RegionalMinister | null {
  return region ? (regional[shortRegionName(region)] ?? null) : null
}

export function getCabinetMinister(ministry: string | null | undefined): CabinetMinister | null {
  return cabinet.find((m) => m.ministry === ministry) ?? null
}

export function getCategoriesForMinistry(ministry: string | null | undefined): string[] {
  return getCabinetMinister(ministry)?.categories ?? []
}

export function getCabinetMinistersForCategory(category: string | null | undefined): CabinetMinister[] {
  if (!category) return []
  const wanted = category.toLowerCase()
  return cabinet.filter((m) => m.categories.some((c) => c.toLowerCase() === wanted))
}

export function getPrimaryCabinetMinister(category: string | null | undefined): CabinetMinister | null {
  return getCabinetMinistersForCategory(category)[0] ?? null
}

export function getLocalGovernmentOffice(where: {
  district?: string | null
  constituency?: string | null
  region?: string | null
}): string | null {
  const district = where.district?.trim()
  if (district) return `Office of the MCE/DCE, ${district} MMDA`
  const constituency = where.constituency?.trim()
  if (constituency) return `Office of the MCE/DCE, ${constituency} MMDA`
  const region = where.region?.trim()
  if (region) return `Office of the MCE/DCE, ${region}`
  return null
}
