/** Usage: npm run create-admin -- person@example.com "Full Name"   (asks for the password) */
import { createInterface } from 'node:readline/promises'
import { registerSchema } from '@civiclens/shared'
import { prisma } from '../src/database/prisma'
import { hashPassword } from '../src/utils/crypto'

const MIN_PASSWORD = 12

async function askPassword(): Promise<string> {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD
  const prompt = createInterface({ input: process.stdin, output: process.stdout })
  const password = await prompt.question(`Password (at least ${MIN_PASSWORD} characters, shown while typing): `)
  prompt.close()
  return password
}

async function main(): Promise<void> {
  const [email, displayName] = process.argv.slice(2)
  if (!email || !displayName) throw new Error('Usage: npm run create-admin -- person@example.com "Full Name"')
  const password = await askPassword()
  if (password.length < MIN_PASSWORD) throw new Error(`The password needs at least ${MIN_PASSWORD} characters`)
  const input = registerSchema.safeParse({ role: 'citizen', email, displayName, password, acceptedTerms: true })
  if (!input.success) throw new Error(input.error.issues[0]!.message)

  if (await prisma.user.findUnique({ where: { email: input.data.email } })) {
    throw new Error('This e-mail already has an account. An administrator can change its role on the website.')
  }
  const user = await prisma.user.create({
    data: {
      email: input.data.email,
      displayName: input.data.displayName,
      passwordHash: await hashPassword(password),
      role: 'admin',
      officialApproved: true,
    },
  })
  await prisma.auditLog.create({
    data: { event: 'permissionChanged', severity: 'critical', userId: user.id, description: 'Administrator created on the server' },
  })
  console.log(`Administrator ${user.email} created.`)
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
