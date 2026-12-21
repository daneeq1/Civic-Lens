import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

/** Validated pair: distinguishable with every form of colour blindness; the second line is also dashed. */
const REPORTED = 'var(--color-chart-1)'
const RESOLVED = 'var(--color-chart-2)'
const TICK = { fill: 'var(--color-muted)', fontSize: 12 }
const line = { strokeWidth: 2, dot: false, activeDot: { r: 5, stroke: 'var(--color-surface)', strokeWidth: 2 }, isAnimationActive: false } as const

interface Point {
  label: string
  reported: number
  resolved: number
}

/** Reported against resolved issues, with the same numbers as a table. */
export function TrendChart({ data, title }: { data: Point[]; title: string }) {
  return (
    <figure className="card p-5">
      <div aria-hidden className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 12, left: -18, bottom: 0 }} accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke="var(--color-chart-grid)" />
            <XAxis dataKey="label" tick={TICK} tickLine={false} axisLine={{ stroke: 'var(--color-line)' }} minTickGap={24} />
            <YAxis allowDecimals={false} tick={TICK} tickLine={false} axisLine={false} />
            <Tooltip cursor={{ stroke: 'var(--color-control)' }} contentStyle={{ borderRadius: 10, border: '1px solid var(--color-line)', background: 'var(--color-raised)', boxShadow: 'var(--shadow-float)', fontSize: 13 }} itemStyle={{ color: 'var(--color-ink)' }} labelStyle={{ color: 'var(--color-muted)' }} />
            <Legend iconType="plainline" formatter={(name: string) => <span className="text-ink text-small">{name}</span>} />
            <Line {...line} dataKey="reported" name="Reported" stroke={REPORTED} />
            <Line {...line} dataKey="resolved" name="Resolved" stroke={RESOLVED} strokeDasharray="6 3" />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <figcaption>
        <details className="mt-3 text-small">
          <summary className="text-primary-ink rounded-sm font-medium">Show as table</summary>
          <div className="mt-2 max-h-72 overflow-auto" tabIndex={0} role="region" aria-label={`${title}, table`}>
            <table className="w-full text-left tabular-nums">
              <thead>
                <tr className="text-muted">
                  <th className="py-1.5 font-medium">Period</th>
                  <th className="text-right font-medium">Reported</th>
                  <th className="text-right font-medium">Resolved</th>
                </tr>
              </thead>
              <tbody>
                {data.map((d) => (
                  <tr key={d.label} className="border-line border-t">
                    <th scope="row" className="py-1.5 font-normal">
                      {d.label}
                    </th>
                    <td className="text-right">{d.reported}</td>
                    <td className="text-right">{d.resolved}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </figcaption>
    </figure>
  )
}
