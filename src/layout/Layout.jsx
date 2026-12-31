import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { AlertTriangle, Bell, CheckCircle2, ChevronsUpDown, CircleX, LogOut, Menu as MenuIcon, PanelLeft, RotateCcw } from 'lucide-react'
import { Confirm, Dialog } from '../components/Dialog'
import { pageOf, Pager } from '../components/fit'
import { focus, IconButton, Menu, MenuItem, press } from '../components/ui'
import { ThemeItem } from '../components/ThemeButton'
import { dueDocs } from '../lib/compliance'
import { reminders, toCollect } from '../lib/fleet'
import { cx } from '../lib/format'
import { smooth, spring } from '../lib/motion'
import { lowItems } from '../lib/stock'
import { toast, useData, useRole, useStore } from '../store/store'
import { pagesFor } from './pages'
import { SearchBox } from './SearchBox'

const Label = ({ children }) => <p className="px-2.5 pb-2 text-[13px] text-muted">{children}</p>

const REMINDERS = 5
function Reminders({ due }) {
  const [page, setPage] = useState(0)
  const { at, shown } = pageOf(due, page, REMINDERS)
  return (
    <Menu className="w-80 max-w-[calc(100vw-24px)]" trigger={(toggle, open) => <IconButton icon={Bell} label={`Reminders, ${due.length}`} aria-expanded={open} onClick={toggle} className="size-9.5 border border-line bg-surface text-ink! shadow-card">{due.length > 0 && <span className="absolute -top-1 -right-1 flex size-4.5 items-center justify-center rounded-full border-2 border-surface bg-[#c42b2b] text-[10px] font-semibold text-white">{due.length}</span>}</IconButton>}>
      <p className="px-2.5 pt-1.5 pb-1 text-sm font-semibold">Reminders</p>
      <ul>
        {shown.map((r) => <li key={r.title + r.date}><Link to={r.to} className={cx('flex gap-2.5 rounded-lg px-2.5 py-2 hover:bg-tile', press, focus)}>{r.late ? <CircleX className="mt-0.5 size-4 shrink-0 text-bad" aria-hidden /> : <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden />}<span className="min-w-0 text-sm"><span className="block font-medium">{r.title}</span><span className={cx('block text-[13px]', r.late ? 'text-bad' : 'text-muted')}>{r.text}</span></span></Link></li>)}
        {!due.length && <li className="flex items-center justify-center gap-2 px-3 py-8 text-sm text-muted"><CheckCircle2 className="size-4 text-good" aria-hidden />Nothing is due soon.</li>}
      </ul>
      {due.length > REMINDERS && <div onClick={(e) => e.stopPropagation()}><Pager at={at} size={REMINDERS} total={due.length} onPage={setPage} /></div>}
    </Menu>
  )
}

export default function Layout() {
  const data = useData()
  const role = useRole()
  const pages = pagesFor(role)
  const { reset, signOut } = useStore()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [slim, setSlim] = useState(false)
  const [more, setMore] = useState(false)
  const [asking, setAsking] = useState(false)
  const main = useRef(null)
  useEffect(() => { main.current.scrollTo(0, 0) }, [pathname])

  const due = reminders(data, role.alerts)
  const running = role.pages['/trips'] ? data.trips.filter((t) => t.status === 'On trip') : []
  const service = data.services.filter((s) => s.status !== 'Done').length
  const badge = { '/trips': running.length, '/maintenance': service, '/inventory': lowItems(data).length, '/payments': toCollect(data).length, '/compliance': dueDocs(data).length }
  const title = pages.find(([to]) => to === pathname)?.[1] || 'Not in your workspace'
  const avatar = <span className="flex size-8.5 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-semibold text-white">{role.person.split(' ').map((w) => w[0]).join('')}</span>
  const accountItems = <><p className="mb-1 border-b border-line px-3 pt-1.5 pb-2.5 text-sm font-medium">{role.person}<span className="block text-[13px] font-normal text-muted">{role.name} workspace</span></p><ThemeItem /><MenuItem icon={RotateCcw} onClick={() => setAsking(true)}>Reset demo data</MenuItem><MenuItem icon={LogOut} onClick={() => { navigate('/'); signOut() }}>Sign out</MenuItem></>
  const tab = (active) => cx('relative flex h-14 w-full cursor-pointer flex-col items-center justify-center gap-1 text-xs', press, focus, active ? 'font-medium text-ink' : 'text-muted')
  const bar = <motion.span layoutId="tab" transition={spring} className="absolute inset-x-1.5 inset-y-1 -z-10 rounded-xl bg-brand-soft" />

  return (
    <div className={cx('flex h-dvh flex-col overflow-clip transition-[padding] duration-300 ease-smooth', slim ? 'lg:pl-17' : 'lg:pl-60')}>
      <aside className={cx('fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-line bg-surface transition-[width] duration-300 ease-smooth lg:flex', slim ? 'w-17' : 'w-60')}>
        <div className={cx('flex h-13 shrink-0 items-center', slim ? 'justify-center' : 'justify-between pr-2 pl-4')}>
          {!slim && <Link to="/" className={cx('flex items-center gap-2 font-semibold tracking-tight whitespace-nowrap', focus)}><img src="/icon.svg" alt="" className="size-7" />Fleet Manager</Link>}
          <IconButton icon={PanelLeft} label={slim ? 'Open the menu' : 'Close the menu'} onClick={() => setSlim(!slim)} />
        </div>
        <nav aria-label="Main menu" className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-3 pt-2">
          {!slim && <Label>{role.name} workspace</Label>}
          <ul className="space-y-0.5">
            {pages.map(([to, text, PageIcon]) => (
              <li key={to}>
                <NavLink to={to} end title={slim ? text : undefined} aria-label={text} className={({ isActive }) => cx('group relative z-0 flex h-9.5 items-center gap-2.5 rounded-lg px-2.5 text-sm short:h-8.5 whitespace-nowrap', press, focus, slim && 'justify-center', isActive ? 'font-medium text-ink' : 'text-ink/75 hover:text-ink')}>
                  {({ isActive }) => (
                    <>
                      {isActive ? <motion.span layoutId="nav" transition={spring} className="absolute inset-0 -z-10 rounded-lg bg-brand-soft" /> : <span className="absolute inset-0 -z-10 rounded-lg bg-tile opacity-0 transition-opacity duration-200 group-hover:opacity-100" />}
                      <PageIcon className="size-4 shrink-0 transition-transform duration-300 ease-smooth group-hover:scale-110" aria-hidden />
                      {!slim && <><span className="flex-1">{text}</span>{badge[to] > 0 && <span className="min-w-6 rounded-full bg-tile px-1.5 py-0.5 text-center text-xs font-medium text-muted ring-1 ring-line">{badge[to]}</span>}</>}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        {!slim && running.length > 0 && (
          <div className="px-3 pb-3 [@media(max-height:749px)]:hidden">
            <Label>On the road now</Label>
            <ul>{running.slice(0, 4).map((t) => <li key={t.id}><Link to={`/trips?open=${t.id}`} className={cx('flex h-8 items-center rounded-lg px-2.5 text-[13px] hover:bg-tile', press, focus)}><span className="truncate">{t.from} to {t.to}</span></Link></li>)}</ul>
          </div>
        )}
        <div className={cx('border-t border-line', slim ? 'flex justify-center py-3' : 'px-2.5 py-1.5')}>
          <Menu up trigger={(toggle, open) => <button type="button" onClick={toggle} aria-expanded={open} aria-label="Account" className={cx('flex w-full cursor-pointer items-center gap-2.5 rounded-xl p-1.5 text-left hover:bg-tile', press, focus)}>{avatar}{!slim && <><span className="min-w-0 flex-1 leading-tight"><span className="block truncate text-sm font-medium">{role.person}</span><span className="block truncate text-xs text-muted">{role.name}</span></span><ChevronsUpDown className="size-4 text-muted" aria-hidden /></>}</button>}>{accountItems}</Menu>
        </div>
      </aside>

      <header className="relative z-20 flex h-13 shrink-0 items-center justify-between gap-2.5 border-b border-line bg-surface px-3 sm:px-5">
        <Link to="/" aria-label="Fleet Manager, go to dashboard" className={cx('shrink-0 lg:hidden', focus)}><img src="/icon.svg" alt="" className="size-8.5" /></Link>
        <p className="text-sm text-muted max-lg:hidden">{title}</p>
        <div className="flex min-w-0 flex-1 items-center justify-end gap-2.5"><SearchBox /><Reminders due={due} /><div className="lg:hidden"><Menu trigger={(toggle, open) => <button type="button" onClick={toggle} aria-expanded={open} aria-label="Account" className={cx('flex cursor-pointer rounded-full', press, focus)}>{avatar}</button>}>{accountItems}</Menu></div></div>
      </header>

      {/* Pages fill this space exactly. It only scrolls on screens too small to hold a usable page. */}
      <main ref={main} className="min-h-0 flex-1 overflow-x-clip overflow-y-auto">
        <motion.div key={pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={smooth} className="mx-auto flex h-full max-w-[1480px] flex-col gap-2.5 px-3 py-3 sm:gap-3 sm:px-5 sm:py-4"><Outlet /></motion.div>
      </main>

      <nav aria-label="Main menu" className="relative z-20 grid shrink-0 grid-cols-5 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
        {pages.slice(0, 4).map(([to, text, PageIcon]) => <NavLink key={to} to={to} end className={({ isActive }) => cx(tab(isActive), 'z-0')}>{({ isActive }) => <>{isActive && bar}<PageIcon className="size-5" aria-hidden />{text}</>}</NavLink>)}
        <button type="button" onClick={() => setMore(true)} className={cx(tab(pages.slice(4).some(([to]) => to === pathname)), 'z-0')}>{pages.slice(4).some(([to]) => to === pathname) && bar}<MenuIcon className="size-5" aria-hidden />More</button>
      </nav>

      <AnimatePresence>
        {more && <Dialog key="more" title="Menu" onClose={() => setMore(false)}><nav aria-label="All pages" className="grid grid-cols-2 gap-2.5">{pages.map(([to, text, PageIcon]) => <NavLink key={to} to={to} end onClick={() => setMore(false)} className={({ isActive }) => cx('flex h-13 items-center gap-2.5 rounded-xl border px-3.5 text-sm font-medium', press, focus, isActive ? 'border-brand bg-brand text-white' : 'border-line hover:bg-tile')}><PageIcon className="size-4.5" aria-hidden />{text}</NavLink>)}</nav></Dialog>}
        {asking && <Confirm key="reset" title="Reset demo data?" text="Everything you added or changed goes back to the original sample data." button="Reset" onYes={() => { reset(); toast('Sample data is back.') }} onClose={() => setAsking(false)} />}
      </AnimatePresence>
    </div>
  )
}
