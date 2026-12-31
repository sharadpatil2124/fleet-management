import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { docStatus, docsOf, kinds } from '../lib/compliance'
import { cx, fmtDate } from '../lib/format'
import { DaysLeft, focus, press, Status } from './ui'

/** The documents of one vehicle or driver, inside its details. Each line opens the document in Compliance. */
export const DocLinks = ({ data, id }) => (
  <div className="mt-3 rounded-xl bg-tile px-3.5 py-2.5 text-sm">
    <h3 className="font-semibold">Documents</h3>
    <ul className="mt-1 divide-y divide-line">
      {docsOf(data, id).map((d) => (
        <li key={d.id}><Link to={`/compliance?open=${d.id}`} className={cx('group flex items-center justify-between gap-3 py-1.5', press, focus)}><span className="min-w-0 flex-1"><span className="block font-medium group-hover:text-deep">{kinds[d.kind].name}</span><span className="block text-[13px] text-muted">{fmtDate(d.expires)}, <DaysLeft date={d.expires} /></span></span><Status value={docStatus(d)} /><ChevronRight className="size-4 text-muted" aria-hidden /></Link></li>
      ))}
    </ul>
  </div>
)
