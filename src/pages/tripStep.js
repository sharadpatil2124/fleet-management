import { startProblem } from '../lib/fleet'
import { toast, useStore } from '../store/store'

/** The next step of a trip: Planned → On trip → Completed. */
export function tripStep(trip, data) {
  const save = (status, text) => { useStore.getState().save('trips', { id: trip.id, status }); toast(text) }
  if (trip.status === 'Planned') return { label: 'Start trip', run: () => { const why = startProblem(data, trip); if (why) toast(why, 'bad'); else save('On trip', 'Trip started.') } }
  if (trip.status === 'On trip') return { label: 'Complete', run: () => save('Completed', 'Trip completed. It is now in Payments.') }
  return null
}
