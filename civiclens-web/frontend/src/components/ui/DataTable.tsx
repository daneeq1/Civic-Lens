import type { MouseEvent, ReactNode } from 'react'
import { useMediaQuery } from '@/hooks/useMediaQuery'

export interface Column<T> {
  header: string
  cell: (row: T) => ReactNode
  /** Numbers are easier to compare when they end at the same line. */
  numeric?: boolean
  /** The cell that names the row. */
  isHeading?: boolean
  className?: string
}
interface DataTableProps<T> {
  label: string
  rows: T[]
  rowKey: (row: T) => string
  columns: Column<T>[]
  /** What a row looks like on a phone. Without it, the same cells are listed with their headings. */
  card?: (row: T) => ReactNode
  /** Lets the mouse use the whole row. One cell also needs a button or link that does the same, for the keyboard. */
  onRow?: (row: T) => void
}

/** Not for clicks on a button inside, and not when somebody has just selected text to copy it. */
const meansRow = (event: MouseEvent) => !(event.target as Element).closest('a, button') && !window.getSelection()?.toString()

const Listed = <T,>({ row, columns }: { row: T; columns: Column<T>[] }) => (
  <>
    {columns.filter((c) => c.isHeading).map((c) => <p key={c.header} className="mb-1 font-semibold">{c.cell(row)}</p>)}
    <dl className="text-small">
      {columns.filter((c) => !c.isHeading).map((c) => (
        <div key={c.header} className="flex justify-between gap-4 py-0.75">
          <dt className="text-muted">{c.header}</dt>
          <dd className="text-right font-medium tabular-nums">{c.cell(row)}</dd>
        </div>
      ))}
    </dl>
  </>
)

/** A table where there is room for one, and a list of cards where there is not. */
export function DataTable<T>({ label, rows, rowKey, columns, card, onRow }: DataTableProps<T>) {
  const roomy = useMediaQuery('(min-width: 768px), print')
  if (!roomy) {
    return (
      <ul aria-label={label} className="card rows overflow-hidden">
        {rows.map((row) => (
          <li key={rowKey(row)} className={`p-4 ${onRow ? 'cursor-pointer' : ''}`} onClick={(e) => meansRow(e) && onRow?.(row)}>
            {card ? card(row) : <Listed row={row} columns={columns} />}
          </li>
        ))}
      </ul>
    )
  }
  return (
    <div className="card overflow-x-auto" tabIndex={0} role="region" aria-label={label}>
      <table className="w-full text-left text-small">
        <thead className="bg-sunken/60 text-muted">
          <tr>
            {columns.map((c) => (
              <th key={c.header} scope="col" className={`px-4 py-2.5 text-label font-semibold whitespace-nowrap ${c.numeric ? 'text-right' : ''}`}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="rows">
          {rows.map((row) => (
            <tr key={rowKey(row)} className={`hover:bg-hover transition-colors ${onRow ? 'cursor-pointer' : ''}`} onClick={(e) => meansRow(e) && onRow?.(row)}>
              {columns.map((c) => {
                const Cell = c.isHeading ? 'th' : 'td'
                return (
                  <Cell key={c.header} {...(c.isHeading && { scope: 'row' })} className={`px-4 py-3 font-normal ${c.numeric ? 'text-right tabular-nums' : ''} ${c.className ?? ''}`}>
                    {c.cell(row)}
                  </Cell>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
