import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { monthly } from '../lib/fleet'
import { inr, inrShort } from '../lib/format'
import { useData } from '../store/store'

const axis = { stroke: 'var(--color-line)', tick: { fill: 'var(--color-muted)', fontSize: 13 }, tickLine: false }

/** Income beside cost for the last six months. */
export function IncomeChart() {
  return (
    <div className="relative min-h-40 flex-1 text-sm"><div className="absolute inset-0">
      <ResponsiveContainer initialDimension={{ width: 400, height: 270 }}>
        <BarChart data={monthly(useData())} barGap={2} barCategoryGap="28%" margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="var(--color-line)" vertical={false} />
          <XAxis dataKey="name" {...axis} />
          <YAxis {...axis} axisLine={false} tickFormatter={inrShort} width={62} />
          <Tooltip formatter={(v) => inr(v)} cursor={{ fill: 'var(--color-tile)' }} contentStyle={{ borderRadius: 10, borderColor: 'var(--color-line)', background: 'var(--color-surface)' }} itemStyle={{ color: 'var(--color-ink)' }} />
          <Legend itemSorter={null} iconType="square" iconSize={10} formatter={(v) => <span className="text-ink">{v}</span>} />
          <Bar dataKey="income" name="Income" fill="var(--color-income)" maxBarSize={26} radius={[5, 5, 0, 0]} animationDuration={600} animationEasing="ease-out" />
          <Bar dataKey="cost" name="Cost" fill="var(--color-cost)" maxBarSize={26} radius={[5, 5, 0, 0]} animationDuration={600} animationEasing="ease-out" />
        </BarChart>
      </ResponsiveContainer>
    </div></div>
  )
}
