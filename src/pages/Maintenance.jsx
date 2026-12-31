import { ListPage } from '../components/ListPage'
import { vehicleName, vehicleOptions, vehicleStatus } from '../lib/fleet'
import { day, fmtDate, inr } from '../lib/format'
import { toast, useStore } from '../store/store'

const fields = [
  { name: 'work', label: 'Work needed', required: true, wide: true, placeholder: 'Regular service' }, { name: 'vehicle', label: 'Vehicle', required: true, options: vehicleOptions },
  { name: 'date', label: 'Date', type: 'date', required: true }, { name: 'garage', label: 'Garage' }, { name: 'cost', label: 'Cost (₹)', type: 'number', required: true },
]
const columns = [
  { label: 'Work', get: (r) => r.work }, { label: 'Vehicle', get: (r, data) => vehicleName(data, r.vehicle) }, { label: 'Date', get: (r) => r.date, as: 'date' },
  { label: 'Garage', get: (r) => r.garage }, { label: 'Cost', get: (r) => r.cost, as: 'money' }, { label: 'Status', get: (r) => r.status, as: 'status' },
]
const filter = { label: 'Status', all: 'All work', options: ['Scheduled', 'In progress', 'Done'], get: (r) => r.status }

export function serviceStep(r, data) {
  const save = (status, text) => { useStore.getState().save('services', { id: r.id, status, ...(status === 'Done' && r.date > day() ? { date: day() } : {}) }); toast(text) }
  if (r.status === 'Scheduled') return { label: 'Start work', run: () => (vehicleStatus(data, r.vehicle) === 'On trip' ? toast(`${vehicleName(data, r.vehicle)} is on a trip now.`, 'bad') : save('In progress', 'Work started. The vehicle shows as In service.')) }
  if (r.status === 'In progress') return { label: 'Mark done', run: () => save('Done', 'Work done. The vehicle is free again.') }
  return null
}
/** The two short lines of a card on small screens. */
const brief = (r, data) => [`${vehicleName(data, r.vehicle)}, ${fmtDate(r.date)}`, `${inr(r.cost)}${r.garage ? `, ${r.garage}` : ''}`]

export default function Maintenance() {
  return <ListPage title="Maintenance" text="Services and repairs, from scheduled to done." list="services" one="service" fields={fields} defaults={{ date: day(), status: 'Scheduled' }} brief={brief} columns={columns} filter={filter} step={serviceStep} />
}
