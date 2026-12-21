/** Writes docs/API.md from src/docs/endpoints.ts. Run: npm run api-docs -w backend */
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { ENDPOINTS } from '../src/docs/endpoints'

const tags = [...new Set(ENDPOINTS.map((e) => e.tag))]
const section = (tag: string) =>
  [
    `## ${tag}`,
    '',
    '| Method | Path | Access | Purpose |',
    '| --- | --- | --- | --- |',
    ...ENDPOINTS.filter((e) => e.tag === tag).map(
      (e) => `| ${e.method.toUpperCase()} | \`${e.path}\` | ${e.access} | ${e.summary.replaceAll('|', '\\|')} |`,
    ),
    '',
  ].join('\n')

const intro = `# CivicLens API

Generated from \`backend/src/docs/endpoints.ts\` by \`npm run api-docs -w backend\`; do not edit by hand.
Field-level schemas are served as OpenAPI 3.1 at \`/api/v1/docs.json\`.

- Base path: \`/api/v1\`
- Success: \`{ "success": true, "data": ..., "meta": { "total", "page", "limit", "pages" } }\` (\`meta\` on lists only)
- Failure: \`{ "success": false, "error": { "code", "message", "fields" } }\`
- Sign-in is an HttpOnly session cookie. Every request except GET needs the header \`X-Requested-With: CivicLens\`.
- Access: **official** = approved official responsible for the issue, **analytics** = approved official or NGO,
  **staff** = administrator or approved government official, **admin** = approved administrator.
`
writeFileSync(resolve('../docs/API.md'), `${intro}\n${tags.map(section).join('\n')}`)
