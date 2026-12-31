import { ListPage } from '../components/ListPage'
import { driverName, driverOptions, vehicleName, vehicleOptions } from '../lib/fleet'
import { day, fmtDate } from '../lib/format'
import { useRole } from '../store/store'
import { tripStep } from './tripStep'

const fields = [
  { name: 'from', label: 'From', required: true, placeholder: 'Pune' }, { name: 'to', label: 'To', required: true, placeholder: 'Mumbai' },
  { name: 'date', label: 'Date', type: 'date', required: true }, { name: 'customer', label: 'Customer', required: true },
  { name: 'vehicle', label: 'Vehicle', required: true, options: vehicleOptions }, { name: 'driver', label: 'Driver', required: true, options: driverOptions },
  { name: 'km', label: 'Distance (km)', type: 'number', required: true }, { name: 'freight', label: 'Trip income (₹)', type: 'number' },
  { name: 'load', label: 'Load', wide: true },
]
/** Roles that do not see money get the form without the income. The accountant adds it later in Payments. */
export const tripFields = (money) => (money ? fields : noMoney)
const noMoney = fields.filter((f) => f.name !== 'freight')
const columns = [
  { label: 'Trip', get: (r) => `${r.from} to ${r.to}` }, { label: 'Date', get: (r) => r.date, as: 'date' }, { label: 'Customer', get: (r) => r.customer },
  { label: 'Vehicle', get: (r, data) => vehicleName(data, r.vehicle) }, { label: 'Driver', get: (r, data) => driverName(data, r.driver) },
  { label: 'Income', get: (r) => r.freight || '', as: 'money' }, { label: 'Status', get: (r) => r.status, as: 'status' },
]
const noIncome = columns.filter((c) => c.label !== 'Income')
const details = { columns: [{ label: 'Load', get: (r) => r.load }, { label: 'Distance', get: (r) => r.km, as: 'number', unit: 'km' }] }
const filter = { label: 'Status', all: 'All trips', options: ['Planned', 'On trip', 'Completed'], get: (r) => r.status }
/** The two short lines of a card on small screens. */
const brief = (r, data) => [`${fmtDate(r.date)}, ${r.customer}`, `${vehicleName(data, r.vehicle)}, ${driverName(data, r.driver)}`]

export default function Trips() {
  const { money } = useRole()
  return <ListPage title="Trips" text="Plan a trip, start it, then mark it complete." list="trips" one="trip" fields={tripFields(money)} defaults={{ date: day(), status: 'Planned' }} brief={brief} columns={money ? columns : noIncome} filter={filter} step={tripStep} details={details} />
}
