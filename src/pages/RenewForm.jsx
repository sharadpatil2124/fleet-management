import { RecordForm } from '../components/RecordForm'
import { checkDoc, kindText, leftText, ownerName, suggestExpiry } from '../lib/compliance'
import { day, fmtDate } from '../lib/format'
import { useData } from '../store/store'

const number = { name: 'number', label: 'Document number', required: true }
const issuer = { name: 'issuer', label: 'Issued by' }
export const docFields = [number, issuer, { name: 'issued', label: 'Issue date', type: 'date', required: true }, { name: 'expires', label: 'Expiry date', type: 'date', required: true }, { name: 'note', label: 'Note', wide: true }]

/** Renews one document: the new dates are already suggested, so usually only the number changes. */
export function RenewForm({ doc, onClose }) {
  const data = useData()
  const fields = [
    { ...number, hint: 'Change it if the new document has a new number.' }, issuer,
    { name: 'issued', label: 'New issue date', type: 'date', required: true, then: (issued) => (issued ? { expires: suggestExpiry(doc, issued) } : {}) },
    { name: 'expires', label: 'New expiry date', type: 'date', required: true, hint: 'Suggested. Check it against the new document.' },
  ]
  return (
    <RecordForm list="documents" one="document" title={`Renew ${kindText(doc.kind)}: ${ownerName(data, doc)}`} intro={`Current expiry date: ${fmtDate(doc.expires)} (${leftText(doc.expires).toLowerCase()})`} button="Renew"
      fields={fields} record={{ ...doc, issued: day(), expires: suggestExpiry(doc, day()) }} check={(v) => checkDoc(v, doc)} done={(v) => `Renewed until ${fmtDate(v.expires)}. ${leftText(v.expires)}.`} onClose={onClose} />
  )
}
