import { z } from 'zod'
import { APP_NAME, APP_VERSION } from '@civiclens/shared'
import { SESSION_COOKIE } from '../middleware/session'
import { ENDPOINTS, type Endpoint } from './endpoints'

type Json = Record<string, unknown>
const jsonSchema = (schema: z.ZodType): Json => z.toJSONSchema(schema, { io: 'input', unrepresentable: 'any' })

function parameters(e: Endpoint): Json[] {
  const path = [...e.path.matchAll(/:(\w+)/g)].map(([, name]) => ({
    name,
    in: 'path',
    required: true,
    schema: { type: 'string' },
  }))
  const properties = e.query ? ((jsonSchema(e.query).properties ?? {}) as Json) : {}
  return [...path, ...Object.entries(properties).map(([name, schema]) => ({ name, in: 'query', schema }))]
}

function operation(e: Endpoint): Json {
  const type = e.multipart ? 'multipart/form-data' : 'application/json'
  const schema = e.body ? jsonSchema(e.body) : { type: 'object' }
  return {
    tags: [e.tag],
    summary: e.summary,
    description: `Access: ${e.access}`,
    parameters: parameters(e),
    ...((e.body || e.multipart) && { requestBody: { required: true, content: { [type]: { schema } } } }),
    ...(e.access !== 'public' && { security: [{ session: [] }] }),
    responses: {
      200: { description: 'Success: { success: true, data, meta? }' },
      default: { description: 'Failure: { success: false, error: { code, message, fields? } }' },
    },
  }
}

export function openApiDocument(): Json {
  const paths = ENDPOINTS.reduce<Record<string, Json>>((acc, e) => {
    const path = e.path.replace(/:(\w+)/g, '{$1}')
    return { ...acc, [path]: { ...acc[path], [e.method]: operation(e) } }
  }, {})
  return {
    openapi: '3.1.0',
    info: {
      title: `${APP_NAME} API`,
      version: APP_VERSION,
      description: 'Every request except GET needs the header "X-Requested-With: CivicLens".',
    },
    servers: [{ url: '/api/v1' }],
    components: { securitySchemes: { session: { type: 'apiKey', in: 'cookie', name: SESSION_COOKIE } } },
    paths,
  }
}
