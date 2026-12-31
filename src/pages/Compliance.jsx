import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence } from 'motion/react'
import { BadgeCheck, CircleX, Clock, FileCheck } from 'lucide-react'
import { ListPage } from '../components/ListPage'
import { DaysLeft, PageHead, Stats, Tabs, ViewOnly } from '../components/ui'
import { ALERT_DAYS, byExpiry, checkDoc, docStatus, docTone, docsWith, kinds, kindText, ownerName } from '../lib/compliance'
import { fmtDate } from '../lib/format'
import { useAccess, useData } from '../store/store'
import { docFields, RenewForm } from './RenewForm'

const columns = [
  { label: 'Vehicle or driver', get: (r, data) => ownerName(data, r) }, { label: 'Document', get: (r) => kinds[r.kind].name, sub: (r) => r.number },
  { label: 'Issue date', get: (r) => r.issued, as: 'date' }, { label: 'Expiry date', get: (r) => r.expires, as: 'date' }, { label: 'Days left', get: (r) => r.expires, as: 'left' },
  { label: 'Status', get: docStatus, as: 'status' },
]
const details = { columns: [{ label: 'Document number', get: (r) => r.number }, { label: 'Issued by', get: (r) => r.issuer }, { label: 'Note', get: (r) => r.note }] }
const filter = { label: 'Status', all: 'All statuses', options: ['Expired', 'Expiring soon', 'Valid'], get: docStatus }
const tabs = { all: undefined, vehicles: (r) => kinds[r.kind].of === 'vehicles', drivers: (r) => kinds[r.kind].of === 'drivers' }
const formTitle = (r, data) => `Edit ${kindText(r.kind)}: ${ownerName(data, r)}`
/** The two short lines of a card on small screens. */
const brief = (r) => [`${kinds[r.kind].name}, ${r.number || 'no number'}`, <>{fmtDate(r.expires)}, <DaysLeft date={r.expires} /></>]

export default function Compliance() {
  const data = useData()
  const access = useAccess('/compliance')
  const [params] = useSearchParams()
  const [tab, setTab] = useState('all')
  const [renewing, setRenewing] = useState(null)
  // A link to a status, or to a document outside the chosen tab, goes back to all documents.
  const linked = data.documents.find((d) => d.id === params.get('open'))
  const hidden = params.has('show') || (linked && tabs[tab] && !tabs[tab](linked))
  useEffect(() => { if (hidden) setTab('all') }, [hidden])

  const [expired, soon, valid] = ['Expired', 'Expiring soon', 'Valid'].map((s) => docsWith(data, s).length)
  const step = (r) => ({ label: 'Renew', run: () => setRenewing(r) })
  return (
    <>
      <PageHead title="Compliance" text="Insurance, fitness, PUC and licences, with the most urgent first.">{access === 'view' && <ViewOnly />}</PageHead>
      <Stats items={[
        { label: 'Expired', icon: CircleX, value: expired, note: expired ? 'Renew these now' : 'None expired', tone: expired ? 'bad' : 'good', to: '/compliance?show=Expired' },
        { label: 'Expiring soon', icon: Clock, value: soon, note: `Within ${ALERT_DAYS} days`, tone: soon ? 'warn' : 'good', to: '/compliance?show=Expiring soon' },
        { label: 'Valid', icon: BadgeCheck, value: valid, note: `Over ${ALERT_DAYS} days left`, tone: 'good', to: '/compliance?show=Valid' },
        { label: 'All documents', icon: FileCheck, value: data.documents.length, note: 'Vehicles and drivers', to: '/compliance?show=All' },
      ]} />
      <ListPage head={false} tabs={<Tabs label="Compliance" value={tab} onChange={setTab} options={[['all', 'All'], ['vehicles', 'Vehicles'], ['drivers', 'Drivers']]} />} title="Documents" list="documents" one="document" allow={['edit']} where={tabs[tab]} fields={docFields} formTitle={formTitle} brief={brief} columns={columns} filter={filter} sort={byExpiry} tone={docTone} check={(v) => checkDoc(v)} details={details} step={step} />
      <AnimatePresence>{renewing && <RenewForm key="renew" doc={renewing} onClose={() => setRenewing(null)} />}</AnimatePresence>
    </>
  )
}
