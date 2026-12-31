import { useState } from 'react'
import { motion } from 'motion/react'
import { Download, IndianRupee, Route, TrendingUp, Wallet } from 'lucide-react'
import { IncomeChart } from '../components/IncomeChart'
import { Select } from '../components/Select'
import { linesIn, pageOf, Pager, useSize } from '../components/fit'
import { Button, Card, PageHead, Stats, Tabs } from '../components/ui'
import { totals } from '../lib/fleet'
import { cx, day, inr, num } from '../lib/format'
import { rise } from '../lib/motion'
import { toast, useData } from '../store/store'

const columns = [['Trips', 'trips'], ['Income', 'income'], ['Fuel', 'fuel'], ['Maintenance', 'service'], ['Parts', 'parts'], ['Other', 'other'], ['Profit', 'profit']]
const text = (key, v) => (key === 'trips' ? v : inr(v))
const tone = (v) => (v < 0 ? 'text-bad' : v > 0 ? 'text-good' : '')

export default function Reports() {
  const data = useData()
  const [days, setDays] = useState('30')
  const [tab, setTab] = useState('vehicles')
  const from = day(1 - Number(days))
  const all = totals(data, { from })
  const rows = data.vehicles.map((v) => ({ id: v.id, name: v.number, model: v.model, ...totals(data, { from, vehicle: v.id }) })).sort((a, b) => b.profit - a.profit)
  // Costs without a vehicle, such as office bills, get their own line so the total adds up.
  const general = all.other - rows.reduce((t, r) => t + r.other, 0)
  if (general) rows.push({ id: 'V-0', name: 'General costs', model: 'No vehicle', trips: 0, income: 0, cost: general, fuel: 0, service: 0, parts: 0, other: general, profit: -general })

  const download = () => {
    const lines = [['Vehicle', ...columns.map(([label]) => label)], ...[...rows, { name: 'Total', ...all }].map((r) => [r.name, ...columns.map(([, k]) => Math.round(r[k]))])]
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([`\ufeff${lines.map((l) => l.join(',')).join('\r\n')}`], { type: 'text/csv' }))
    link.download = 'vehicle-report.csv'
    link.click()
    URL.revokeObjectURL(link.href)
    toast('Report downloaded. It opens in Excel.')
  }

  return (
    <>
      <PageHead title="Reports" text="What each vehicle earns and costs.">
        <div className="flex gap-2"><Select aria-label="Period" className="w-38 sm:w-44" value={days} onChange={setDays} options={[['30', 'Last 30 days'], ['90', 'Last 3 months'], ['180', 'Last 6 months']]} /><Button icon={Download} onClick={download} className="max-sm:px-3"><span className="max-sm:sr-only">Download</span></Button></div>
      </PageHead>
      <Stats items={[
        { label: 'Trips completed', icon: Route, value: all.trips, note: `${num(all.km)} km` }, { label: 'Income', icon: IndianRupee, value: all.income, format: inr, note: 'From completed trips' },
        { label: 'Total cost', icon: Wallet, value: all.cost, format: inr, note: 'Fuel, repairs, parts' }, { label: 'Profit', icon: TrendingUp, value: all.profit, format: inr, note: all.income ? `${Math.round((all.profit / all.income) * 100)}% of income` : 'No income yet', tone: all.profit < 0 ? 'bad' : 'good' },
      ]} />
      <Card className="flex min-h-0 flex-1 flex-col">
        <div className="shrink-0 pb-2.5"><Tabs label="Report" value={tab} onChange={setTab} options={[['vehicles', 'Profit by vehicle'], ['months', 'Last 6 months']]} /></div>
        {tab === 'vehicles' ? <VehicleTable rows={rows} all={all} /> : <IncomeChart />}
      </Card>
    </>
  )
}

const LINE = 38
/** Every vehicle on one line with the total below. On a small screen each vehicle becomes a short summary. */
function VehicleTable({ rows, all }) {
  const [box, { width, height }] = useSize()
  const [page, setPage] = useState(0)
  const table = width >= 700
  const size = table ? linesIn(height - 36 - LINE, LINE, { min: 3 }) : linesIn(height, 58, { min: 3 })
  const { at, shown } = pageOf(rows, page, size)
  const line = Math.min(46, Math.max(LINE, Math.floor((height - 36) / (Math.min(size, rows.length) + 1))))
  return (
    <>
      <div ref={box} className="min-h-55 flex-1 basis-0 overflow-clip">
        {table ? (
          <table className="w-full text-sm">
            <thead><tr style={{ height: 36 }} className="text-[13px] text-muted"><th className="rounded-l-lg bg-tile px-3 text-left font-normal">Vehicle</th>{columns.map(([label]) => <th key={label} className="bg-tile px-3 text-right font-normal last:rounded-r-lg">{label}</th>)}</tr></thead>
            <tbody>{shown.map((r, i) => <motion.tr key={r.id} {...rise(i)} style={{ height: line }} className="border-b border-line transition-colors duration-200 hover:bg-canvas"><td className="px-3 leading-tight whitespace-nowrap"><span className="block font-medium">{r.name}</span><span className="block text-[13px] text-muted">{r.model}</span></td>{columns.map(([label, k]) => <td key={label} className={cx('px-3 text-right tabular-nums', k === 'profit' && cx('font-medium', tone(r.profit)))}>{text(k, r[k])}</td>)}</motion.tr>)}</tbody>
            <tfoot><tr style={{ height: line }} className="font-semibold"><td className="px-3">Total</td>{columns.map(([label, k]) => <td key={label} className="px-3 text-right tabular-nums">{text(k, all[k])}</td>)}</tr></tfoot>
          </table>
        ) : (
          <ul>{shown.map((r) => <li key={r.id} style={{ height: 58 }} className="flex flex-col justify-center border-b border-line px-1.5 last:border-0"><div className="flex justify-between gap-3 text-sm font-medium"><span>{r.name}</span><span className={tone(r.profit)}>{inr(r.profit)}</span></div><p className="truncate text-[13px] text-muted">{r.trips} {r.trips === 1 ? 'trip' : 'trips'}, income {inr(r.income)}, cost {inr(r.cost)}</p></li>)}</ul>
        )}
      </div>
      <Pager at={at} size={size} total={rows.length} onPage={setPage} />
    </>
  )
}
