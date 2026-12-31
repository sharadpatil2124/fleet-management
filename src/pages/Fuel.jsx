import { ListPage } from '../components/ListPage'
import { fuelCost, vehicleName, vehicleOptions } from '../lib/fleet'
import { day, fmtDate, inr, num } from '../lib/format'

const fields = [
  { name: 'date', label: 'Date', type: 'date', required: true }, { name: 'vehicle', label: 'Vehicle', required: true, options: vehicleOptions },
  { name: 'litres', label: 'Litres', type: 'number', required: true }, { name: 'rate', label: 'Rate per litre (₹)', type: 'number', required: true },
  { name: 'station', label: 'Fuel station', wide: true },
]
const columns = [
  { label: 'Vehicle', get: (r, data) => vehicleName(data, r.vehicle) }, { label: 'Date', get: (r) => r.date, as: 'date' }, { label: 'Fuel station', get: (r) => r.station },
  { label: 'Litres', get: (r) => r.litres, as: 'number' }, { label: 'Amount', get: fuelCost, as: 'money' },
]/** The two short lines of a card on small screens. */
const brief = (r) => [`${fmtDate(r.date)}, ${r.station || 'no station'}`, `${num(r.litres)} litres, ${inr(fuelCost(r))}`]

export default function Fuel() {
  return <ListPage title="Fuel" text="Every fuel fill, by vehicle." list="fuel" one="fuel entry" fields={fields} defaults={{ date: day(), rate: 92.4 }} brief={brief} columns={columns} />
}
