import { DocLinks } from '../components/DocLinks'
import { ListPage } from '../components/ListPage'
import { expiryOf } from '../lib/compliance'
import { totals, vehicleStatus } from '../lib/fleet'
import { fmtDate, inr } from '../lib/format'
import { useRole } from '../store/store'

const types = ['Truck', 'Trailer', 'Tipper', 'Pickup', 'Van', 'Car']
const fields = [
  { name: 'number', label: 'Vehicle number', required: true, placeholder: 'MH 12 AB 1234' }, { name: 'model', label: 'Model', required: true, placeholder: 'Tata Signa 2823' },
  { name: 'type', label: 'Type', required: true, options: types }, { name: 'capacity', label: 'Capacity (tonnes)', type: 'number' },
  // Asked once for a new vehicle. After that, documents are changed in Compliance.
  { name: 'insurance', label: 'Insurance valid until', type: 'date', required: true, addOnly: true }, { name: 'fitness', label: 'Fitness valid until', type: 'date', required: true, addOnly: true },
  { name: 'puc', label: 'PUC valid until', type: 'date', required: true, addOnly: true },
]
const columns = [
  { label: 'Vehicle', get: (r) => r.number }, { label: 'Model', get: (r) => r.model }, { label: 'Type', get: (r) => r.type },
  { label: 'Insurance until', get: (r, data) => expiryOf(data, r.id, 'insurance'), as: 'date', listOnly: true }, { label: 'Fitness until', get: (r, data) => expiryOf(data, r.id, 'fitness'), as: 'date', listOnly: true },
  { label: 'Status', get: (r, data) => vehicleStatus(data, r.id), as: 'status' },
]
const filter = { label: 'Status', all: 'All vehicles', options: ['Available', 'On trip', 'In service'], get: (r, data) => vehicleStatus(data, r.id) }
const plain = (v) => v.replace(/\s/g, '').toUpperCase()
const check = (v, data) => (data.vehicles.some((x) => x.id !== v.id && plain(x.number) === plain(v.number)) ? { number: 'This vehicle is already added.' } : {})
const inUse = (r, data) => (['trips', 'fuel', 'services', 'expenses', 'stock'].some((k) => data[k].some((x) => x.vehicle === r.id)) ? 'This vehicle has trips or costs, so it cannot be deleted.' : '')

const capacity = [{ label: 'Capacity', get: (r) => r.capacity || '', as: 'number', unit: 'tonnes' }]
const docs = (r, data) => <DocLinks data={data} id={r.id} />
const details = {
  columns: capacity,
  more: (r, data) => {
    const t = totals(data, { vehicle: r.id })
    return (
      <>
        {docs(r, data)}
        <dl className="mt-3 grid grid-cols-4 gap-2 rounded-xl bg-tile px-3.5 py-2.5">
          {[['Trips done', t.trips], ['Income', inr(t.income)], ['Cost', inr(t.cost)], ['Profit', inr(t.profit)]].map(([k, v]) => <div key={k}><dt className="text-[13px] text-muted">{k}</dt><dd className="mt-0.5 text-sm font-semibold tracking-tight sm:text-lg tabular-nums">{v}</dd></div>)}
        </dl>
      </>
    )
  },
}
/** The two short lines of a card on small screens. */
const brief = (r, data) => [`${r.model}, ${r.type}`, `Insurance until ${fmtDate(expiryOf(data, r.id, 'insurance'))}`]

export default function Vehicles() {
  const { money } = useRole()
  return <ListPage title="Vehicles" text="Your vehicles, their papers and where they stand today." list="vehicles" one="vehicle" fields={fields} brief={brief} columns={columns} filter={filter} check={check} inUse={inUse} details={money ? details : { columns: capacity, more: docs }} />
}
