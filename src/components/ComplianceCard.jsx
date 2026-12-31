import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence } from 'motion/react'
import { CircleX, Clock } from 'lucide-react'
import { ALERT_DAYS, docStatus, docsWith, dueDocs, kinds, ownerName } from '../lib/compliance'
import { cx, fmtDate } from '../lib/format'
import { RenewForm } from '../pages/RenewForm'
import { useAccess, useData } from '../store/store'
import { FitList } from './Panels'
import { DaysLeft, focus, press } from './ui'

const totals = [['Expired', 'expired', CircleX, 'bg-bad-soft text-bad'], ['Expiring soon', `in ${ALERT_DAYS} days`, Clock, 'bg-warn-soft text-warn']]

/** Compliance on the dashboard: how many documents need attention, and the most urgent ones. */
export function ComplianceCard() {
  const data = useData()
  const access = useAccess('/compliance')
  const [renewing, setRenewing] = useState(null)
  const next = docsWith(data, 'Valid')[0]
  const extra = totals.map(([status, label, Icon, color]) => { const n = docsWith(data, status).length; return <Link key={status} to={`/compliance?show=${status}`} aria-label={`${status}: ${n} documents`} className={cx('flex h-7 items-center gap-1.5 rounded-lg px-2 text-[13px] font-medium whitespace-nowrap', press, focus, n ? color : 'bg-tile text-muted')}><Icon className="size-3.5 shrink-0" aria-hidden />{n}<span className="@max-sm:hidden">{label}</span></Link> })
  return (
    <>
      <FitList title="Compliance" extra={extra} to="/compliance" empty={<span>All documents are valid.{next && ` Next: ${ownerName(data, next)}, ${fmtDate(next.expires)}.`}</span>}
        rows={dueDocs(data).map((d) => ({ id: d.id, title: ownerName(data, d), text: <>{kinds[d.kind].name}, <DaysLeft date={d.expires} /></>, side: fmtDate(d.expires), late: docStatus(d) === 'Expired', step: access !== 'view' && { label: 'Renew', run: () => setRenewing(d) } }))} />
      <AnimatePresence>{renewing && <RenewForm key="renew" doc={renewing} onClose={() => setRenewing(null)} />}</AnimatePresence>
    </>
  )
}
