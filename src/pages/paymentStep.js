import { day, inr } from '../lib/format'
import { payStatus } from '../lib/fleet'
import { toast, useStore } from '../store/store'

/** The next step of a payment. `edit` opens the form when the trip has no amount yet. */
export function paymentStep(trip, data, edit) {
  const status = payStatus(trip)
  if (status === 'Amount missing') return { label: 'Add amount', run: edit }
  if (status === 'To collect') return { label: 'Mark received', run: () => { useStore.getState().save('trips', { id: trip.id, paid: day() }); toast(`${inr(trip.freight)} received from ${trip.customer}.`) } }
  return null
}
