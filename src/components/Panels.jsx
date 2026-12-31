import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { CheckCircle2 } from 'lucide-react'
import { cx } from '../lib/format'
import { rise } from '../lib/motion'
import { linesIn, useSize } from './fit'
import { Button, Card, focus, press, Status, Tabs } from './ui'

export const linkClass = cx('shrink-0 rounded-md px-1.5 py-1 text-sm text-muted underline underline-offset-3 hover:text-deep', press, focus)
const wideScreen = window.matchMedia('(min-width: 768px)')
const LINE = 52

/** The parts of a dashboard: side by side on a wide screen, one at a time with tabs on a phone. */
export function Panels({ items, className }) {
  const [wide, setWide] = useState(wideScreen.matches)
  const [tab, setTab] = useState(items[0].tab)
  useEffect(() => {
    const change = () => setWide(wideScreen.matches)
    wideScreen.addEventListener('change', change)
    return () => wideScreen.removeEventListener('change', change)
  }, [])
  if (wide) return <div className={cx('grid min-h-0 flex-1 auto-rows-[minmax(166px,1fr)] gap-3', className)}>{items.map(({ tab: key, span, panel }) => <div key={key} className={cx('flex min-w-0 flex-col', span)}>{panel}</div>)}</div>
  return <><Tabs fill label="Dashboard" value={tab} onChange={setTab} options={items.map((i) => [i.tab, i.tab])} /><div key={tab} className="flex min-h-42 flex-1 flex-col">{items.find((i) => i.tab === tab).panel}</div></>
}

/** A dashboard list with as many lines as fit. Each row: { id, title, text, side, late, status, step }. */
export function FitList({ title, extra, to, rows, empty }) {
  const [box, { height }] = useSize()
  const fit = linesIn(height, LINE)
  return (
    <Card title={title} extra={extra} action={<Link to={to} className={linkClass}>View all{rows.length > fit && ` ${rows.length}`}</Link>} className="@container flex min-h-0 flex-1 flex-col">
      <ul ref={box} className="min-h-0 flex-1 basis-0 overflow-clip">
        {rows.slice(0, fit).map((r, i) => (
          <motion.li key={r.id} {...rise(i)} style={{ height: LINE }} className={cx('flex items-center gap-3 border-b border-line px-2 last:border-0', r.late && 'bg-bad-soft/40')}>
            <Link to={`${to}?open=${r.id}`} className={cx('min-w-0 flex-1 text-sm', focus)}><span className="block truncate font-medium">{r.title}</span><span className="block truncate text-[13px] text-muted">{r.text}</span></Link>
            {r.side && <span className="shrink-0 text-[13px] text-muted @max-lg:hidden">{r.side}</span>}
            {r.status && <span className={r.step ? '@max-md:hidden' : ''}><Status value={r.status} /></span>}
            {r.step && <Button small onClick={r.step.run}>{r.step.label}</Button>}
          </motion.li>
        ))}
        {!rows.length && <li className="flex h-full items-center justify-center gap-2 px-4 text-sm text-muted"><CheckCircle2 className="size-4 shrink-0 text-good" aria-hidden />{empty}</li>}
      </ul>
    </Card>
  )
}
