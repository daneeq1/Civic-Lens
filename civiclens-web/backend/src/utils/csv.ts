export type Cell = string | number | boolean | null | undefined

/** Spreadsheets run text starting with = + - @ as formulas; a quote disarms it. */
export function safeCell(value: Cell): string | number {
  if (typeof value === 'number') return value
  const text = value === null || value === undefined ? '' : String(value)
  return /^[=+\-@\t\r]/.test(text) ? `'${text}` : text
}

const escape = (value: Cell) => {
  const text = String(safeCell(value))
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

/** The BOM makes Excel read the file as UTF-8. */
export const toCsv = (rows: Cell[][]) => `\uFEFF${rows.map((r) => r.map(escape).join(',')).join('\r\n')}\r\n`
