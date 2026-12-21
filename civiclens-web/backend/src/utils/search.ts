/** Prisma passes % and _ on to SQL as wildcards; people who type them mean the characters. */
export const containsText = (query: string) => ({
  contains: query.replace(/[\\%_]/g, String.raw`\$&`),
  mode: 'insensitive' as const,
})
