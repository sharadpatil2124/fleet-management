import { AlertTriangle, CalendarCheck, HandCoins, IndianRupee } from 'lucide-react'
import { ListPage } from '../components/ListPage'
import { Stats } from '../components/ui'
import { payStatus, toCollect, vehicleName } from '../lib/fleet'
import { day, daysUntil, fmtDate, inr, sum } from '../lib/format'
import { useData } from '../store/store'
import { paymentStep } from './paymentStep'

const fields = [{ name: 'freight', label: 'Amount (₹)', type: 'number', required: true }, { name: 'paid', label: 'Received on', type: 'date' }]
const columns = [
  { label: 'Trip', get: (r) => `${r.from} to ${r.to}` }, { label: 'Trip date', get: (r) => r.date, as: 'date' }, { label: 'Customer', get: (r) => r.customer }, { label: 'Vehicle', get: (r, data) => vehicleName(data, r.vehicle) },
  { label: 'Amount', get: (r) => r.freight || '', as: 'money' }, { label: 'Received on', get: (r) => r.paid, as: 'date' }, { label: 'Status', get: payStatus, as: 'status' },
]
const filter = { label: 'Status', all: 'All payments', options: ['To collect', 'Received', 'Amount missing'], get: payStatus }
const check = (v) => (v.paid && v.paid > day() ? { paid: 'The date cannot be in the future.' } : v.paid && v.paid < v.date ? { paid: 'This is before the trip.' } : {})
const completed = (t) => t.status === 'Completed'
const people = (n) => `${n} ${n === 1 ? 'payment' : 'payments'}`
/** The two short lines of a card on small screens. */
const brief = (r) => [`${r.customer}, ${fmtDate(r.date)}`, r.freight ? inr(r.freight) : 'No amount yet']

export default function Payments() {
  const data = useData()
  const due = toCollect(data)
  const late = due.filter((t) => daysUntil(t.date) < -15)
  const got = data.trips.filter((t) => t.paid >= day(-29))
  const missing = due.filter((t) => !(t.freight > 0)).length
  const top = <Stats items={[
    { label: 'To collect', icon: HandCoins, value: sum(due, (t) => t.freight), format: inr, note: people(due.length) }, { label: 'Over 15 days', icon: AlertTriangle, value: sum(late, (t) => t.freight), format: inr, note: people(late.length), tone: late.length ? 'bad' : undefined },
    { label: 'Received, 30 days', icon: IndianRupee, value: sum(got, (t) => t.freight), format: inr, note: people(got.length), tone: 'good' }, { label: 'Amount missing', icon: CalendarCheck, value: missing, note: missing ? 'Add the trip amount' : 'All trips have one' },
  ]} />
  return <ListPage title="Payments" text="Money from completed trips: what is due and what has been received." list="trips" one="payment" where={completed} allow={['edit']} fields={fields} brief={brief} columns={columns} filter={filter} check={check} step={paymentStep} top={top} />
}
