import { day, daysUntil, fmtDate } from './format'

/** A document is "Expiring soon" from this many days before it ends. */
export const ALERT_DAYS = 15

/**
 * The documents to keep valid. `months` is how long a renewal usually lasts; it only fills in a suggested date.
 * `early` means a renewal made before the end carries on from the old expiry date, so no days are lost.
 */
export const kinds = {
  insurance: { name: 'Vehicle insurance', of: 'vehicles', months: 12, early: true },
  fitness: { name: 'Fitness certificate', of: 'vehicles', months: 12, early: true },
  puc: { name: 'PUC certificate', of: 'vehicles', months: 6 },
  licence: { name: "Driver's licence", of: 'drivers', months: 60, early: true },
}

// Status and days left are worked out from today's date each time they are shown. They are never stored.
export const docStatus = (d) => { const left = daysUntil(d.expires); return left < 0 ? 'Expired' : left <= ALERT_DAYS ? 'Expiring soon' : 'Valid' }
export const docTone = (d) => ({ Expired: 'bad', 'Expiring soon': 'warn' })[docStatus(d)]
const days = (n) => `${n.toLocaleString('en-IN')} ${n === 1 ? 'day' : 'days'}`
/** 12 days left, Expires today, or Expired 4 days ago. */
export const leftText = (expires) => { const left = daysUntil(expires); return left < 0 ? `Expired ${days(-left)} ago` : left === 0 ? 'Expires today' : `${days(left)} left` }

export const byExpiry = (a, b) => a.expires.localeCompare(b.expires) || a.id.localeCompare(b.id, 'en', { numeric: true })
export const docsWith = (data, status) => data.documents.filter((d) => docStatus(d) === status).sort(byExpiry)
/** Expired documents first, then those that end within 15 days. */
export const dueDocs = (data) => [...docsWith(data, 'Expired'), ...docsWith(data, 'Expiring soon')]
export const ownerName = (data, d) => { const o = data[kinds[d.kind].of].find((x) => x.id === d.owner); return o?.number || o?.name || '–' }
/** The document name inside a sentence: "Renew fitness certificate". */
export const kindText = (kind) => kinds[kind].name.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())
export const docsOf = (data, id) => data.documents.filter((d) => d.owner === id)
export const expiryOf = (data, id, kind) => docsOf(data, id).find((d) => d.kind === kind)?.expires || ''

const iso = (x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`
/** The last day of a period: 1 Jan for 12 months ends on 31 Dec. */
export function periodEnd(start, months) {
  const [y, m, d] = start.split('-').map(Number)
  const lastDay = new Date(y, m - 1 + months + 1, 0).getDate()
  return iso(new Date(y, m - 1 + months, d > lastDay ? lastDay : d - 1))
}
/** The first day of a period that ends on `end`. */
export const periodStart = (end, months) => dayAfter(periodEnd(dayAfter(end), -months))
const dayAfter = (date) => { const [y, m, d] = date.split('-').map(Number); return iso(new Date(y, m - 1, d + 1)) }
/** The usual expiry date for a document renewed on `issued`. */
export function suggestExpiry(doc, issued) {
  const { months, early } = kinds[doc.kind]
  const next = dayAfter(doc.expires)
  return periodEnd(early && next > issued ? next : issued, months)
}

/** Mistakes in the dates. `old` is the document being renewed. */
export function checkDoc(v, old) {
  if (v.issued > day()) return { issued: 'The date cannot be in the future.' }
  if (v.expires <= v.issued) return { expires: 'This must be after the issue date.' }
  if (old && v.expires <= old.expires) return { expires: `This must be after the current expiry date, ${fmtDate(old.expires)}.` }
  return old && v.expires < day() ? { expires: 'This date has already passed.' } : {}
}

/** Splits a new vehicle or driver form into the record itself and its documents. */
export function splitDocs(list, form) {
  const record = { ...form }
  const documents = Object.keys(kinds).filter((k) => kinds[k].of === list).map((kind) => {
    const doc = { kind, number: form[`${kind}Number`] || '', issuer: '', issued: '', expires: form[kind] }
    delete record[kind]
    delete record[`${kind}Number`]
    return doc
  })
  return { record, documents }
}
