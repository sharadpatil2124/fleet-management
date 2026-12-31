import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { AlertTriangle, ChevronLeft, ChevronRight, HandCoins, IndianRupee, Plus, Route, TrendingUp, Truck, Wallet, Wrench } from 'lucide-react'
import { ComplianceCard } from '../components/ComplianceCard'
import { IncomeChart } from '../components/IncomeChart'
import { FitList, Panels } from '../components/Panels'
import { RecordForm } from '../components/RecordForm'
import { TruckArt } from '../components/TruckArt'
import { Button, Card, focus, IconButton, PageHead, Stats, Status } from '../components/ui'
import { driverName, payStatus, toCollect, totals, vehicleName, vehicleStatus } from '../lib/fleet'
import { cx, day, fmtDate, inr, sum } from '../lib/format'
import { smooth } from '../lib/motion'
import { roles } from '../lib/roles'
import { amountOf, inStock, lowItems, stockStatus } from '../lib/stock'
import { useData, useRole } from '../store/store'
import { expenseFields } from './Expenses'
import { serviceStep } from './Maintenance'
import { paymentStep } from './paymentStep'
import { tripFields } from './Trips'
import { tripStep } from './tripStep'

const count = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`

/** Change against the 30 days before, such as "+12% vs previous". */
function change(now, before) {
  if (before <= 0) return { note: 'No earlier figures' }
  const p = Math.round(((now - before) / before) * 100)
  return { note: `${p > 0 ? '+' : p < 0 ? '−' : ''}${Math.abs(p)}% vs previous`, tone: p > 0 ? 'good' : p < 0 ? 'bad' : undefined }
}
const openTrips = (data) => data.trips.filter((t) => t.status !== 'Completed').sort((a, b) => a.date.localeCompare(b.date))

function CurrentTrips() {
  const data = useData()
  const { money } = useRole()
  return <FitList title="Current trips" to="/trips" empty="No trips are planned or running." rows={openTrips(data).map((t) => ({ id: t.id, title: `${t.from} to ${t.to}`, text: `${vehicleName(data, t.vehicle)}, ${driverName(data, t.driver)}`, side: `${fmtDate(t.date)}${money && t.freight ? `, ${inr(t.freight)}` : ''}`, status: t.status, step: tripStep(t, data) }))} />
}

/** One vehicle at a time, with buttons for the previous and next one. */
function YourVehicles() {
  const data = useData()
  const [at, setAt] = useState(0)
  const n = data.vehicles.length
  const v = data.vehicles[at % n]
  const t = v && totals(data, { vehicle: v.id })
  return (
    <Card title="Your vehicles" className="flex min-h-0 flex-1 flex-col" action={n > 1 && <div className="flex items-center text-[13px] text-muted tabular-nums"><IconButton icon={ChevronLeft} label="Previous vehicle" onClick={() => setAt((at + n - 1) % n)} className="size-9" />{(at % n) + 1} of {n}<IconButton icon={ChevronRight} label="Next vehicle" onClick={() => setAt((at + 1) % n)} className="size-9" /></div>}>
      {v ? (
        <motion.div key={v.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={smooth} className="flex min-h-0 flex-1">
          <Link to={`/vehicles?open=${v.id}`} className={cx('group flex min-w-0 flex-1 flex-col rounded-xl border border-line p-1.5 transition duration-300 ease-smooth hover:border-glow/60', focus)}>
            <div className="relative min-h-0 flex-1 overflow-clip rounded-lg bg-tile"><TruckArt type={v.type} className="absolute inset-0 m-auto h-[88%] max-h-44 w-auto max-w-full transition-transform duration-500 ease-smooth group-hover:translate-x-2" /><span className="absolute top-1.5 right-1.5"><Status value={vehicleStatus(data, v.id)} /></span></div>
            <div className="flex items-end justify-between gap-2 px-1.5 pt-1.5 text-[13px]"><span className="min-w-0"><span className="block truncate text-sm font-medium">{v.number}</span><span className="block truncate text-muted">{v.model}</span></span><span className="shrink-0 text-right"><span className={cx('block font-medium', t.profit < 0 ? 'text-bad' : 'text-good')}>{inr(t.profit)} profit</span><span className="block text-muted">{count(t.trips, 'trip')}</span></span></div>
          </Link>
        </motion.div>
      ) : <p className="m-auto text-sm text-muted">No vehicles yet.</p>}
    </Card>
  )
}

function LowStock() {
  const data = useData()
  return <FitList title="Low stock" to="/inventory" empty="Every item is well stocked." rows={lowItems(data).map((i) => ({ id: i.id, title: i.name, text: `${amountOf(inStock(data, i.id), i.unit)} left, minimum ${i.min}`, status: stockStatus(data, i) }))} />
}
function Workshop() {
  const data = useData()
  const rows = data.services.filter((s) => s.status !== 'Done').sort((a, b) => a.date.localeCompare(b.date))
  return <FitList title="Workshop" to="/maintenance" empty="No work is waiting." rows={rows.map((s) => ({ id: s.id, title: s.work, text: `${vehicleName(data, s.vehicle)}, ${fmtDate(s.date)}`, status: s.status, step: serviceStep(s, data) }))} />
}
function PaymentsDue({ act }) {
  const data = useData()
  // A trip without an amount has no one-click step here; its line opens it in Payments.
  return <FitList title="Payments to collect" to="/payments" empty="Every payment has been received." rows={toCollect(data).map((t) => ({ id: t.id, title: `${t.customer}, ${t.freight > 0 ? inr(t.freight) : 'no amount yet'}`, text: `${t.from} to ${t.to}, ${fmtDate(t.date)}`, status: payStatus(t), step: act && t.freight > 0 && paymentStep(t) }))} />
}

function AdminHome() {
  const data = useData()
  const now = totals(data, { from: day(-29) })
  const before = totals(data, { from: day(-59), to: day(-30) })
  const free = data.vehicles.filter((v) => vehicleStatus(data, v.id) === 'Available').length
  const open = openTrips(data)
  const running = open.filter((t) => t.status === 'On trip').length
  return (
    <>
      <Stats items={[
        { label: 'Vehicles', icon: Truck, value: data.vehicles.length, note: `${free} available now`, to: '/vehicles' }, { label: 'On trip now', icon: Route, value: running, note: `${open.length - running} planned`, to: '/trips' },
        { label: 'Income, 30 days', icon: IndianRupee, value: now.income, format: inr, ...change(now.income, before.income), to: '/reports' }, { label: 'Profit, 30 days', icon: TrendingUp, value: now.profit, format: inr, ...change(now.profit, before.profit), to: '/reports' },
      ]} />
      <Panels className="grid-cols-2 xl:grid-cols-6" items={[
        { tab: 'Alerts', span: 'xl:col-span-3', panel: <ComplianceCard /> }, { tab: 'Trips', span: 'xl:col-span-3', panel: <CurrentTrips /> },
        { tab: 'Stock', span: 'xl:col-span-2', panel: <LowStock /> }, { tab: 'Payments', span: 'xl:col-span-2', panel: <PaymentsDue /> }, { tab: 'Vehicles', span: 'col-span-2 xl:col-span-2', panel: <YourVehicles /> },
      ]} />
    </>
  )
}

function OperatorHome() {
  const data = useData()
  const open = openTrips(data)
  const running = open.filter((t) => t.status === 'On trip').length
  const status = (s) => data.vehicles.filter((v) => vehicleStatus(data, v.id) === s).length
  const low = lowItems(data).length
  const work = data.services.filter((s) => s.status !== 'Done')
  return (
    <>
      <Stats items={[
        { label: 'On trip now', icon: Route, value: running, note: `${open.length - running} planned`, to: '/trips' }, { label: 'Vehicles free', icon: Truck, value: status('Available'), note: `of ${data.vehicles.length} vehicles`, to: '/vehicles' },
        { label: 'Low stock', icon: AlertTriangle, value: low, note: low ? 'Order these soon' : 'All well stocked', tone: low ? 'bad' : 'good', to: '/inventory' }, { label: 'In workshop', icon: Wrench, value: status('In service'), note: `${work.filter((s) => s.status === 'Scheduled').length} scheduled`, to: '/maintenance' },
      ]} />
      <Panels className="grid-cols-2" items={[{ tab: 'Alerts', panel: <ComplianceCard /> }, { tab: 'Trips', panel: <CurrentTrips /> }, { tab: 'Stock', panel: <LowStock /> }, { tab: 'Workshop', panel: <Workshop /> }]} />
    </>
  )
}

function AccountantHome() {
  const data = useData()
  const now = totals(data, { from: day(-29) })
  const before = totals(data, { from: day(-59), to: day(-30) })
  const due = toCollect(data)
  const got = data.trips.filter((t) => t.paid >= day(-29))
  return (
    <>
      <Stats items={[
        { label: 'To collect', icon: HandCoins, value: sum(due, (t) => t.freight), format: inr, note: count(due.length, 'payment'), to: '/payments' }, { label: 'Received, 30 days', icon: IndianRupee, value: sum(got, (t) => t.freight), format: inr, note: count(got.length, 'payment'), tone: 'good', to: '/payments' },
        { label: 'Cost, 30 days', icon: Wallet, value: now.cost, format: inr, note: 'Fuel, repairs, parts', to: '/reports' }, { label: 'Profit, 30 days', icon: TrendingUp, value: now.profit, format: inr, ...change(now.profit, before.profit), to: '/reports' },
      ]} />
      <Panels className="grid-cols-2" items={[{ tab: 'Payments', panel: <PaymentsDue act /> }, { tab: 'Income and cost', panel: <Card title="Income and cost, last 6 months" className="flex min-h-0 flex-1 flex-col"><IncomeChart /></Card> }]} />
    </>
  )
}

/** What each workspace opens with, and its main button. */
const homes = {
  [roles.admin.name]: { Home: AdminHome, text: 'Here is your fleet today.', one: 'trip', list: 'trips' },
  [roles.operator.name]: { Home: OperatorHome, text: 'Here is the work for today.', one: 'trip', list: 'trips' },
  [roles.accountant.name]: { Home: AccountantHome, text: 'Here is the money side of the fleet.', one: 'expense', list: 'expenses' },
}

export default function Dashboard() {
  const role = useRole()
  const [adding, setAdding] = useState(false)
  const { Home, text, one, list } = homes[role.name]
  return (
    <>
      <PageHead title={`Welcome back, ${role.person.split(' ')[0]}!`} text={text}>
        <div className="flex gap-2.5"><span className="hidden h-10.5 items-center rounded-lg border border-line bg-surface px-3.5 text-sm shadow-card sm:flex">{fmtDate(day())}</span><Button look="primary" icon={Plus} onClick={() => setAdding(true)}>Add {one}</Button></div>
      </PageHead>
      <Home />
      <AnimatePresence>{adding && <RecordForm list={list} one={one} fields={list === 'trips' ? tripFields(role.money) : expenseFields} defaults={{ date: day(), ...(list === 'trips' && { status: 'Planned' }) }} onClose={() => setAdding(false)} />}</AnimatePresence>
    </>
  )
}
