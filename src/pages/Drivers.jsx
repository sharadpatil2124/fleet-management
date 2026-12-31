import { DocLinks } from '../components/DocLinks'
import { ListPage } from '../components/ListPage'
import { docsOf, expiryOf } from '../lib/compliance'
import { driverStatus } from '../lib/fleet'
import { fmtDate } from '../lib/format'

const fields = [
  { name: 'name', label: 'Name', required: true }, { name: 'phone', label: 'Phone', required: true, inputMode: 'tel', placeholder: '10 digits' },
  // Asked once for a new driver. After that, the licence is changed in Compliance.
  { name: 'licenceNumber', label: 'Licence number', required: true, addOnly: true }, { name: 'licence', label: 'Licence valid until', type: 'date', required: true, addOnly: true },
  { name: 'onLeave', label: 'On leave now', required: true, start: 'No', options: ['No', 'Yes'] },
]
const columns = [
  { label: 'Driver', get: (r) => r.name }, { label: 'Phone', get: (r) => r.phone }, { label: 'Licence number', get: (r, data) => docsOf(data, r.id)[0]?.number },
  { label: 'Licence until', get: (r, data) => expiryOf(data, r.id, 'licence'), as: 'date', listOnly: true }, { label: 'Trips done', get: (r, data) => data.trips.filter((t) => t.driver === r.id && t.status === 'Completed').length, as: 'number' },
  { label: 'Status', get: (r, data) => driverStatus(data, r), as: 'status' },
]
const filter = { label: 'Status', all: 'All drivers', options: ['Available', 'On trip', 'On leave'], get: (r, data) => driverStatus(data, r) }
const check = (v) => (/^\d{10}$/.test(String(v.phone).replace(/\s/g, '')) ? {} : { phone: 'Enter a 10-digit phone number.' })
const inUse = (r, data) => (data.trips.some((t) => t.driver === r.id) ? 'This driver has trips, so they cannot be deleted.' : '')
const details = { more: (r, data) => <DocLinks data={data} id={r.id} /> }
/** The two short lines of a card on small screens. */
const brief = (r, data) => [r.phone, `${docsOf(data, r.id)[0]?.number}, valid until ${fmtDate(expiryOf(data, r.id, 'licence'))}`]

export default function Drivers() {
  return <ListPage title="Drivers" text="Contact details, licences and who is free today." list="drivers" one="driver" fields={fields} brief={brief} columns={columns} filter={filter} check={check} inUse={inUse} details={details} />
}
