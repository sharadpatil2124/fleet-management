import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Boxes, FileCheck, HandCoins, Route, Search, Truck, Users } from 'lucide-react'
import { inputClass, Mark } from '../components/ui'
import { byExpiry, kinds, leftText, ownerName } from '../lib/compliance'
import { vehicleName } from '../lib/fleet'
import { amountOf, inStock } from '../lib/stock'
import { cx, fmtDate } from '../lib/format'
import { pop } from '../lib/motion'
import { useData, useRole } from '../store/store'

/** Finds a vehicle, driver, document, item, trip or payment from any page, within the pages this role can open. */
export function SearchBox() {
  const data = useData()
  const { pages } = useRole()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const box = useRef(null)
  useEffect(() => {
    const out = (e) => !box.current?.contains(e.target) && setOpen(false)
    document.addEventListener('pointerdown', out)
    return () => document.removeEventListener('pointerdown', out)
  }, [])

  const word = q.trim().toLowerCase()
  const all = word ? [
    ...data.vehicles.map((r) => ({ id: r.id, to: '/vehicles', icon: Truck, title: r.number, text: r.model })),
    ...data.drivers.map((r) => ({ id: r.id, to: '/drivers', icon: Users, title: r.name, text: r.phone })),
    ...data.items.map((r) => ({ id: r.id, to: '/inventory', icon: Boxes, title: r.name, text: `${amountOf(inStock(data, r.id), r.unit)} in stock` })),
    ...[...data.documents].sort(byExpiry).map((r) => ({ id: r.id, to: '/compliance', icon: FileCheck, title: `${kinds[r.kind].name}, ${ownerName(data, r)}`, text: `${r.number || 'No number yet'}, ${leftText(r.expires).toLowerCase()}` })),
    ...[...data.trips].reverse().filter((r) => pages['/trips'] || r.status === 'Completed').map((r) => ({ id: r.id, ...(pages['/trips'] ? { to: '/trips', icon: Route } : { to: '/payments', icon: HandCoins }), title: `${r.from} to ${r.to}`, text: `${fmtDate(r.date)}, ${r.customer}, ${vehicleName(data, r.vehicle)}` })),
  ].filter((r) => pages[r.to] && `${r.title} ${r.text}`.toLowerCase().includes(word)).slice(0, 7) : []
  const go = (r) => { navigate(`${r.to}?open=${r.id}`); setQ(''); setOpen(false) }
  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(Math.min(all.length - 1, active + 1)) } else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(Math.max(0, active - 1)) } else if (e.key === 'Enter' && all[active]) go(all[active]); else if (e.key === 'Escape') setOpen(false)
  }

  return (
    <div ref={box} className="relative min-w-0 flex-1 sm:max-w-64">
      <Search className="pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2 text-muted" aria-hidden />
      <input type="search" role="combobox" aria-expanded={open && !!word} aria-controls="search-results" aria-label="Search everything" placeholder="Search for something..." value={q} onFocus={() => setOpen(true)} onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(0) }} onKeyDown={onKeyDown} className={cx(inputClass, 'h-9.5 pl-9')} />
      <AnimatePresence>
        {open && word && (
          <motion.ul id="search-results" role="listbox" {...pop()} className="absolute right-0 z-40 mt-2 w-80 max-w-[calc(100vw-24px)] rounded-xl border border-line bg-surface p-1.5 shadow-pop max-sm:-right-24">
            {all.map((r, i) => <li key={r.to + r.id} role="option" aria-selected={i === active} onClick={() => go(r)} onPointerMove={() => setActive(i)} className={cx('flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 transition duration-150 active:scale-[0.98]', i === active && 'bg-tile')}><Mark page={r.to} icon={r.icon} /><span className="min-w-0"><span className="block truncate text-sm font-medium">{r.title}</span><span className="block truncate text-[13px] text-muted">{r.text}</span></span></li>)}
            {!all.length && <li className="px-3 py-6 text-center text-sm text-muted">Nothing found.</li>}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
