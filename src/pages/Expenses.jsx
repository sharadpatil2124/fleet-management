import { ListPage } from '../components/ListPage'
import { vehicleName, vehicleOptions } from '../lib/fleet'
import { day, fmtDate, inr } from '../lib/format'

const categories = ['Toll', 'Driver allowance', 'Parking', 'Insurance', 'Office', 'Other']
export const expenseFields = [
  { name: 'category', label: 'Expense type', required: true, options: categories }, { name: 'amount', label: 'Amount (₹)', type: 'number', required: true },
  { name: 'date', label: 'Date', type: 'date', required: true }, { name: 'vehicle', label: 'Vehicle', options: vehicleOptions },
  { name: 'note', label: 'Note', wide: true },
]
const columns = [
  { label: 'Expense', get: (r) => r.category }, { label: 'Date', get: (r) => r.date, as: 'date' }, { label: 'Vehicle', get: (r, data) => (r.vehicle ? vehicleName(data, r.vehicle) : '') },
  { label: 'Note', get: (r) => r.note }, { label: 'Amount', get: (r) => r.amount, as: 'money' },
]
const filter = { label: 'Expense type', all: 'All types', options: categories, get: (r) => r.category }
/** The two short lines of a card on small screens. */
const brief = (r, data) => [`${fmtDate(r.date)}, ${r.vehicle ? vehicleName(data, r.vehicle) : 'no vehicle'}`, `${inr(r.amount)}${r.note ? `, ${r.note}` : ''}`]

export default function Expenses() {
  return <ListPage title="Expenses" text="Tolls, allowances and other costs. Fuel, repairs and parts have their own pages." list="expenses" one="expense" fields={expenseFields} defaults={{ date: day() }} brief={brief} columns={columns} filter={filter} />
}
