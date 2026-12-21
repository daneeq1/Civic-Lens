import { PLACE_KIND_LABELS, agencyPlaceQuery, agencyPlaceSchema, agencyPlaceUpdateSchema, type AgencyPlaceDto } from '@civiclens/shared'
import type { z } from 'zod'
import { prisma } from '../../database/prisma'
import type { User } from '../../generated/prisma/client'
import { isAdmin } from '../../middleware/session'
import { audit } from '../../services/audit'
import { conflict, notFound } from '../../utils/errors'
import type { RequestContext } from '../../utils/http'
import { toPlaceDto } from './agencyReports.mapper'
import * as repo from './agencyReports.repository'

type PlaceQuery = z.output<typeof agencyPlaceQuery>
type PlaceData = z.output<typeof agencyPlaceSchema>
type PlaceUpdate = z.output<typeof agencyPlaceUpdateSchema>

/** Reporters see the active places; administrators can ask for the retired ones too. */
export async function list(user: User, q: PlaceQuery): Promise<AgencyPlaceDto[]> {
  const rows = await repo.listPlaces(q.agency, q.region, q.all === true && isAdmin(user))
  return rows.map(toPlaceDto)
}

export async function create(user: User, data: PlaceData, ctx: RequestContext): Promise<AgencyPlaceDto> {
  const duplicate = await prisma.agencyPlace.findFirst({
    where: { agency: data.agency, kind: data.kind, region: data.region, name: { equals: data.name, mode: 'insensitive' } },
  })
  if (duplicate) throw conflict('This place is already on the list', { name: 'This place is already on the list' })
  const place = await prisma.agencyPlace.create({ data: { ...data, address: data.address ?? null } })
  await audit(ctx, {
    event: 'agencyPlaceChanged', userId: user.id, description: `${PLACE_KIND_LABELS[place.kind]} added: ${place.name}`,
  })
  return toPlaceDto(place)
}

export async function update(user: User, id: string, data: PlaceUpdate, ctx: RequestContext): Promise<AgencyPlaceDto> {
  if (!(await repo.findPlace(id))) throw notFound('Place')
  const place = await prisma.agencyPlace.update({ where: { id }, data })
  const what = data.active === false ? 'retired' : data.active === true ? 'restored' : 'edited'
  await audit(ctx, { event: 'agencyPlaceChanged', userId: user.id, description: `${PLACE_KIND_LABELS[place.kind]} ${what}: ${place.name}` })
  return toPlaceDto(place)
}
