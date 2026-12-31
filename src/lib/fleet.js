import { dueDocs, kinds, leftText, ownerName } from './compliance'
import { day, daysUntil, fmtDate, inr, num, sum } from './format'
import { amountOf, inStock, lowItems, stockBook } from './stock'

export const vehicleName = (data, id) => data.vehicles.find((v) => v.id === id)?.number || '–'
export const driverName = (data, id) => data.drivers.find((x) => x.id === id)?.name || '–'
export const vehicleOptions = (data) => data.vehicles.map((v) => [v.id, `${v.number} (${v.model})`])
export const driverOptions = (data) => data.drivers.map((x) => [x.id, x.name])

// Status is worked out from trips and services, so it can never disagree with them.
export const vehicleStatus = (data, id) => {
  if (data.trips.some((t) => t.vehicle === id && t.status === 'On trip')) return 'On trip'
  return data.services.some((s) => s.vehicle === id && s.status === 'In progress') ? 'In service' : 'Available'
}
export const driverStatus = (data, driver) => (data.trips.some((t) => t.driver === driver.id && t.status === 'On trip') ? 'On trip' : driver.onLeave === 'Yes' ? 'On leave' : 'Available')

export const fuelCost = (f) => f.litres * f.rate

/** Income, cost and profit from completed trips and entries between two dates, for one vehicle or the whole fleet. */
export function totals(data, { from = '', to = day(), vehicle } = {}) {
  const pick = (rows) => rows.filter((r) => r.date >= from && r.date <= to && (!vehicle || r.vehicle === vehicle))
  const done = pick(data.trips).filter((t) => t.status === 'Completed')
  const income = sum(done, (t) => t.freight)
  const fuel = sum(pick(data.fuel), fuelCost)
  const service = sum(pick(data.services).filter((s) => s.status === 'Done'), (s) => s.cost)
  const other = sum(pick(data.expenses), (e) => e.amount)
  const parts = sum(pick(data.stock).filter((m) => m.type === 'Stock out'), (m) => stockBook(data).amount[m.id])
  const cost = fuel + service + parts + other
  return { trips: done.length, km: sum(done, (t) => t.km), income, fuel, service, parts, other, cost, profit: income - cost }
}

/** Income and cost for each of the last six months. */
export function monthly(data) {
  return Array.from({ length: 6 }, (_, i) => {
    const x = new Date()
    x.setDate(1)
    x.setMonth(x.getMonth() - 5 + i)
    const key = `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}`
    const { income, cost } = totals(data, { from: `${key}-01`, to: `${key}-31` })
    return { name: x.toLocaleDateString('en-IN', { month: 'short' }), income, cost }
  })
}

/** Money for a completed trip: Amount missing, To collect, or Received. */
export const payStatus = (t) => (t.paid ? 'Received' : t.freight > 0 ? 'To collect' : 'Amount missing')
export const toCollect = (data) => data.trips.filter((t) => t.status === 'Completed' && !t.paid).sort((a, b) => a.date.localeCompare(b.date))

/** What needs attention soon: late first, then by date. `alerts` lists the pages this role gets reminders for. */
export function reminders(data, alerts) {
  const papers = dueDocs(data).map((d) => ({ title: `${ownerName(data, d)}: ${kinds[d.kind].name}`, date: d.expires, to: `/compliance?open=${d.id}`, late: daysUntil(d.expires) < 0, text: `${leftText(d.expires)}, ${fmtDate(d.expires)}` }))
  const services = data.services.filter((s) => s.status === 'Scheduled' && daysUntil(s.date) <= 14).map((s) => ({ title: `${vehicleName(data, s.vehicle)}: ${s.work}`, date: s.date, to: '/maintenance', late: daysUntil(s.date) < 0, text: `Service ${daysUntil(s.date) < 0 ? 'was due' : 'due'} on ${fmtDate(s.date)}` }))
  const parts = lowItems(data).map((i) => ({ title: `${i.name}: ${inStock(data, i.id) > 0 ? 'low stock' : 'out of stock'}`, date: day(), to: `/inventory?open=${i.id}`, late: inStock(data, i.id) <= 0, text: `${amountOf(inStock(data, i.id), i.unit)} left, minimum ${num(i.min)}` }))
  const unpaid = toCollect(data).filter((t) => daysUntil(t.date) < -15).map((t) => ({ title: `${t.customer}: payment pending`, date: t.date, to: `/payments?open=${t.id}`, late: false, text: `${t.freight > 0 ? inr(t.freight) : 'Amount missing'}, trip on ${fmtDate(t.date)}` }))
  return [...papers, ...services, ...parts, ...unpaid].filter((r) => alerts.includes(r.to.split('?')[0])).sort((a, b) => b.late - a.late || a.date.localeCompare(b.date))
}

/** Why a trip cannot start now, or an empty string when it can. */
export function startProblem(data, trip) {
  const vehicle = vehicleStatus(data, trip.vehicle)
  if (vehicle !== 'Available') return `${vehicleName(data, trip.vehicle)} is ${vehicle.toLowerCase()} now. Choose another vehicle or wait.`
  const driver = data.drivers.find((x) => x.id === trip.driver)
  const status = driver ? driverStatus(data, driver) : 'missing'
  return status === 'Available' ? '' : `${driver?.name || 'The driver'} is ${status.toLowerCase()} now. Choose another driver or wait.`
}
