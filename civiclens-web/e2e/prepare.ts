/** Empties the end-to-end database, applies the migrations and creates the administrator. */
import { execFileSync } from 'node:child_process'
import { ADMIN } from './people'

const url = process.env.DATABASE_URL ?? ''
if (!new URL(url).pathname.endsWith('_test')) throw new Error('The end-to-end database name must end in "_test"')

const run = (command: string, args: string[], env = {}) =>
  execFileSync(command, args, { stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, ...env } })

run('npx', ['prisma', 'migrate', 'deploy'])
const { prisma } = await import('../backend/src/database/prisma')
const tables = await prisma.$queryRaw<{ name: string }[]>`
  SELECT tablename AS name FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`
await prisma.$executeRawUnsafe(`TRUNCATE ${tables.map((t) => `"${t.name}"`).join(', ')} RESTART IDENTITY CASCADE`)
await prisma.$disconnect()
run('npx', ['tsx', 'scripts/create-admin.ts', ADMIN.email, ADMIN.name], { ADMIN_PASSWORD: ADMIN.password })
