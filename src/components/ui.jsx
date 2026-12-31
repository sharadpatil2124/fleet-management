import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { animate, AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Eye } from 'lucide-react'
import { docTone, leftText } from '../lib/compliance'
import { pop, rise, spring } from '../lib/motion'
import { cx } from '../lib/format'

export const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
/** Every clickable element shares this: a soft colour change, and a slight press on click. */
export const press = 'transition duration-200 ease-smooth active:scale-[0.96] motion-reduce:transform-none'

const looks = {
  primary: 'border-brand bg-brand text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_1px_3px_rgb(140_50_0/0.3)] hover:border-brand-hover hover:bg-brand-hover',
  outline: 'border-line bg-surface text-ink shadow-card hover:border-glow/60 hover:bg-tile',
  danger: 'border-line bg-surface text-bad shadow-card hover:border-bad/40 hover:bg-bad-soft',
}
export function Button({ look = 'outline', small, icon: Icon, className, children, ...p }) {
  return (
    <button type="button" className={cx('inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border font-medium whitespace-nowrap', small ? 'h-8.5 px-3 text-[13px]' : 'h-10.5 px-4 text-sm', press, focus, looks[look], className)} {...p}>
      {Icon && <Icon className="size-4" aria-hidden />}{children}
    </button>
  )
}
export function IconButton({ icon: Icon, label, className, children, ...p }) {
  return <button type="button" aria-label={label} title={label} className={cx('relative inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-tile hover:text-ink disabled:cursor-default disabled:opacity-35', press, focus, className)} {...p}><Icon className="size-4.5" aria-hidden />{children}</button>
}

const tones = { Available: 'good', Completed: 'good', Done: 'good', 'On trip': 'brand', 'In progress': 'brand', Planned: 'neutral', Scheduled: 'neutral', 'In service': 'warn', 'On leave': 'neutral', 'In stock': 'good', 'Low stock': 'warn', 'Out of stock': 'bad', 'Stock in': 'good', 'Stock out': 'brand', Valid: 'good', 'Expiring soon': 'warn', Expired: 'bad', Received: 'good', 'To collect': 'warn', 'Amount missing': 'bad' }
const toneClass = { good: 'bg-good-soft text-good', brand: 'bg-brand-soft text-deep', warn: 'bg-warn-soft text-warn', bad: 'bg-bad-soft text-bad', neutral: 'bg-line/70 text-muted' }
export const Status = ({ value }) => <motion.span key={value} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={spring} className={cx('inline-block rounded-md px-2 py-0.5 text-[13px] font-medium whitespace-nowrap', toneClass[tones[value] || 'neutral'])}>{value}</motion.span>

/** Days until a document ends, red once it has expired and amber in the last 15 days. */
export const DaysLeft = ({ date, className }) => { const tone = docTone({ expires: date }); return <span className={cx(tone ? 'font-medium' : 'text-muted', tone === 'bad' && 'text-bad', tone === 'warn' && 'text-warn', className)}>{leftText(date)}</span> }

const colors = { '/vehicles': 'bg-[#35b5cd]', '/drivers': 'bg-[#9a80e6]', '/inventory': 'bg-[#f0914c]', '/compliance': 'bg-[#ee6d6d]', '/trips': 'bg-[#8cc63f]', '/payments': 'bg-[#e9b838]' }
/** The coloured square in search results. Each kind of record has its own colour, because the list mixes them. */
export const Mark = ({ page, icon: Icon }) => <span className={cx('inline-flex size-6 shrink-0 items-center justify-center rounded-md text-white', colors[page])}><Icon className="size-3.5" aria-hidden /></span>

export function Card({ title, extra, action, children, className }) {
  return (
    <motion.section {...rise(2)} className={cx('min-w-0 rounded-2xl border border-line/70 bg-surface p-2.5 shadow-card', className)}>
      {title && <header className="flex h-9 shrink-0 items-center gap-2 px-2 pb-1"><h2 className="mr-auto truncate font-semibold">{title}</h2>{extra}{action}</header>}
      {children}
    </motion.section>
  )
}

/** Counts smoothly from the old figure to the new one. */
export function Count({ value, format = (v) => Math.round(v) }) {
  const ref = useRef(null)
  const from = useRef(0)
  const still = useReducedMotion()
  const show = useRef(format)
  show.current = format
  useEffect(() => {
    if (still) { ref.current.textContent = show.current(value); return }
    const run = animate(from.current, value, { duration: 0.7, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => { from.current = v; if (ref.current) ref.current.textContent = show.current(v) } })
    return () => run.stop()
  }, [value, still])
  return <span ref={ref}>{format(still ? value : 0)}</span>
}

/** Four key figures in one low row, on phones as well. */
export function Stats({ items }) {
  return (
    <dl className="grid shrink-0 grid-cols-4 gap-1.5 sm:gap-3 max-sm:short:hidden">
      {items.map(({ label, value, format, note, tone, icon: Icon, to }, i) => (
        <motion.div key={label} {...rise(i)} className={cx('relative flex min-w-0 flex-col rounded-xl border border-line/70 bg-surface px-2 py-1.5 shadow-card transition duration-300 ease-smooth sm:rounded-2xl sm:px-3.5 sm:py-2.5', to && 'hover:shadow-lift active:scale-[0.98] motion-reduce:transform-none')}>
          <dt className="flex items-center justify-between gap-2 text-[11px] leading-tight text-muted max-sm:order-last sm:text-sm">{label}<span className="hidden size-7 shrink-0 items-center justify-center rounded-lg bg-tile text-ink sm:flex"><Icon className="size-4" aria-hidden /></span></dt>
          <dd className="flex min-w-0 flex-wrap items-baseline gap-x-2.5"><span className={cx('text-sm font-semibold tracking-tight tabular-nums max-[359px]:text-[13px] sm:text-xl', tone === 'bad' && 'max-sm:text-bad', tone === 'warn' && 'max-sm:text-warn')}><Count value={value} format={format} /></span><span className={cx('truncate text-[13px] max-sm:hidden', tone === 'good' ? 'text-good' : tone === 'bad' ? 'text-bad' : tone === 'warn' ? 'text-warn' : 'text-muted')}>{note}</span></dd>
          {to && <Link to={to} aria-label={`Open ${label.toLowerCase()}`} className={cx('absolute inset-0 rounded-2xl', focus)} />}
        </motion.div>
      ))}
    </dl>
  )
}

/** Switches between parts of a page. The orange tab slides to the chosen one. */
export function Tabs({ label, options, value, onChange, fill }) {
  return (
    <div role="tablist" aria-label={label} className={cx('flex shrink-0 gap-1 rounded-xl border border-line bg-surface p-1', fill ? 'w-full' : 'w-fit max-w-full')}>
      {options.map(([v, text]) => <button key={v} type="button" role="tab" aria-selected={v === value} onClick={() => onChange(v)} className={cx('relative z-0 h-8 cursor-pointer rounded-lg font-medium whitespace-nowrap', fill ? 'flex-1 px-1 text-[13px] max-[359px]:text-xs' : 'px-3.5 text-sm', press, focus, v === value ? 'text-white' : 'text-muted hover:text-deep')}>{v === value && <motion.span layoutId={label} transition={spring} className="absolute inset-0 -z-10 rounded-lg bg-brand" />}{text}</button>)}
    </div>
  )
}

/** Shown where a role may look but not change anything. */
export const ViewOnly = () => <span className="inline-flex h-8.5 items-center gap-1.5 rounded-lg bg-brand-soft px-3 text-[13px] font-medium text-deep"><Eye className="size-4" aria-hidden />View only</span>

export function PageHead({ title, text, children }) {
  return (
    <header className="flex min-h-10.5 shrink-0 items-center justify-between gap-3">
      <div className="min-w-0 flex-1"><h1 className="text-lg leading-tight font-semibold tracking-tight sm:text-xl">{title}</h1><p className="truncate text-sm text-muted max-sm:hidden">{text}</p></div>
      {children}
    </header>
  )
}

export const inputClass = 'h-10.5 w-full min-w-0 rounded-lg border border-field bg-surface px-3 text-sm text-ink transition duration-200 placeholder:text-muted hover:border-glow/60 focus:border-brand focus:ring-3 focus:ring-glow/20 focus:outline-none aria-invalid:border-bad max-sm:text-base'

export function Menu({ trigger, children, up, className = 'w-56' }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return
    const out = (e) => !ref.current?.contains(e.target) && setOpen(false)
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', out)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', out); document.removeEventListener('keydown', esc) }
  }, [open])
  return (
    <div ref={ref} className="relative">
      {trigger(() => setOpen(!open), open)}
      <AnimatePresence>{open && <motion.div {...pop(up ? 6 : -6)} onClick={() => setOpen(false)} className={cx('absolute z-40 rounded-xl border border-line bg-surface p-1.5 shadow-pop', up ? 'bottom-full left-0 mb-2 origin-bottom-left' : 'right-0 mt-2 origin-top-right', className)}>{children}</motion.div>}</AnimatePresence>
    </div>
  )
}
export const MenuItem = ({ icon: Icon, children, ...p }) => <button type="button" className={cx('flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-tile', press, focus)} {...p}><Icon className="size-4 text-muted" aria-hidden />{children}</button>
