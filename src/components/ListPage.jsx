import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { cx, fmtDate, inr, num } from '../lib/format'
import { rise } from '../lib/motion'
import { toast, useAccess, useData, useStore } from '../store/store'
import { Confirm, Dialog } from './Dialog'
import { linesIn, pageOf, Pager, useSize } from './fit'
import { RecordForm } from './RecordForm'
import { Select } from './Select'
import { Button, Card, DaysLeft, focus, inputClass, PageHead, press, Status, ViewOnly } from './ui'

const show = (c, r, data) => {
  const v = c.get(r, data)
  if (v === '' || v == null) return '–'
  return { money: inr, date: fmtDate, number: (x) => `${num(x)}${c.unit ? ` ${c.unit}` : ''}`, status: (x) => <Status value={x} />, left: (x) => <DaysLeft date={x} /> }[c.as]?.(v) ?? v
}
/** A value in the list, with the smaller text of `sub` under it. */
const cell = (c, r, data) => (c.sub ? <>{show(c, r, data)}<span className="block text-[13px] text-muted">{c.sub(r, data)}</span></> : show(c, r, data))
const newest = (a, b) => (a.date && b.date ? b.date.localeCompare(a.date) || b.id.localeCompare(a.id, 'en', { numeric: true }) : 0)
const rowTone = { bad: 'bg-bad-soft/40' }
// Smallest heights of a table line, the table heading and a card. Lines grow a little to use the space left over.
const ROW = 42
const HEAD = 36
const CARD = 78
const GAP = 6
const link = cx('cursor-pointer rounded-md px-1.5 py-1 text-[13px] text-muted hover:bg-brand-soft hover:text-deep', press, focus)

/**
 * The page used by every module: search, one filter, a table (cards on phones), and dialogs to view, add, edit and delete.
 * It shows as many records as fit the screen; the rest are on the next pages.
 * `brief(row, data)` gives the two short lines of a card, and `tabs` go in front of the search.
 * The signed-in role decides which of these appear. `allow` can limit them further, `where` limits the records,
 * `top` goes between the heading and the list, and `head={false}` leaves the heading out.
 * `sort` replaces newest first, `tone(row)` tints a line red when it returns 'bad', and `formTitle(row, data)` names the edit form.
 * step(row, data, edit) returns the next action of a record as { label, run }, or a list of them.
 * columns: [{ label, get(row, data), as: 'money' | 'date' | 'number' | 'status' | 'left', sub(row), listOnly }]; the first one is the title.
 * A link with ?open=id opens a record, and ?show=value sets the filter.
 */
export function ListPage({ title, text, list, one, fields, defaults, check, columns, filter, step, inUse, details, where, top, head = true, sort = newest, tabs, brief, tone, formTitle, allow = ['add', 'edit', 'delete'] }) {
  const data = useData()
  const access = useAccess(useLocation().pathname)
  const can = (action) => allow.includes(action) && (access === 'all' || (access === 'edit' && action !== 'delete'))
  const remove = useStore((s) => s.remove)
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState('')
  const [only, setOnly] = useState('All')
  const [page, setPage] = useState(0)
  const [box, { width, height }] = useSize()
  const [form, setForm] = useState(null)
  const [removing, setRemoving] = useState(null)

  // A link can choose the filter, such as Expired from the dashboard.
  const asked = params.get('show')
  useEffect(() => { if (asked) { setOnly(asked); setQ(''); setPage(0) } }, [asked])
  // Dates move on while the app is open, so the list is worked out again when the day changes.
  const today = useStore((s) => s.today)

  const own = useMemo(() => (where ? data[list].filter(where) : data[list]), [data, list, where])
  const rows = useMemo(() => {
    const word = q.trim().toLowerCase()
    const found = own.filter((r) => (only === 'All' || filter.get(r, data) === only) && (!word || columns.some((c) => `${c.as === 'date' ? fmtDate(c.get(r, data)) : c.get(r, data)} ${c.sub?.(r, data) ?? ''}`.toLowerCase().includes(word))))
    return found.sort(sort)
  }, [data, own, q, only, columns, filter, sort, today])

  // The open record is kept in the address, so search and other pages can link straight to it.
  const view = own.find((r) => r.id === params.get('open'))
  const open = (r) => setParams({ open: r.id }, { replace: true })
  const close = () => setParams({}, { replace: true })
  const table = width >= 870
  const across = width >= 560 ? 2 : 1
  const size = table ? linesIn(height - HEAD, ROW, { min: 3 }) : linesIn(height, CARD, { gap: GAP }) * across
  const { at, shown } = pageOf(rows, page, size)
  // A record that was just added can belong on another page, so go there.
  const known = useRef(data[list].length)
  useEffect(() => {
    const added = data[list].length > known.current && data[list].at(-1).id
    known.current = data[list].length
    const i = added ? rows.findIndex((r) => r.id === added) : -1
    if (i >= 0) setPage(Math.floor(i / size))
  }, [data, list, rows, size])
  const rowHeight = Math.min(52, Math.max(ROW, Math.floor((height - HEAD) / size)))
  const cardHeight = Math.min(92, Math.max(CARD, Math.floor((height + GAP) / (size / across)) - GAP))
  const [main, ...rest] = columns
  const status = columns.find((c) => c.as === 'status')
  const right = (c) => ['money', 'number'].includes(c.as)
  const steps = (r) => (access === 'view' ? [] : [step?.(r, data, () => { close(); setForm({ record: r }) })].flat().filter(Boolean))
  const next = (r, look = 'primary') => steps(r).map((s, i) => <Button key={s.label} small look={i ? 'outline' : look} onClick={(e) => { e.stopPropagation(); s.run() }}>{s.label}</Button>)
  const askRemove = (r) => { const why = inUse?.(r, data); if (why) return toast(why, 'bad'); close(); setRemoving(r) }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      {head && <PageHead title={title} text={text}>{can('add') ? <Button look="primary" icon={Plus} onClick={() => setForm({})}>Add {one}</Button> : access === 'view' && <ViewOnly />}</PageHead>}
      {top}
      <Card className="flex min-h-0 flex-1 flex-col">
        <div className="flex shrink-0 flex-wrap gap-2 pb-2.5">
          {tabs && <div className="max-sm:basis-full">{tabs}</div>}
          <span className="relative min-w-0 flex-1 sm:max-w-xs"><Search className="pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2 text-muted" aria-hidden /><input type="search" aria-label={`Search ${title.toLowerCase()}`} placeholder="Search" value={q} onChange={(e) => { setQ(e.target.value); setPage(0) }} className={cx(inputClass, 'pl-9')} /></span>
          {filter && <Select aria-label={filter.label} className="w-40 shrink-0 sm:w-44" value={only} onChange={(v) => { setOnly(v); setPage(0); if (asked) close() }} options={[['All', filter.all], ...filter.options]} />}
        </div>

        <div ref={box} className="min-h-41 flex-1 basis-0 overflow-clip">
          {!rows.length ? <motion.p {...rise()} className="flex h-full items-center justify-center text-sm text-muted">{own.length ? 'Nothing matches your search.' : `No ${title.toLowerCase()} yet.`}</motion.p> : table ? (
            <table className="w-full text-sm">
              <thead><tr style={{ height: HEAD }} className="text-[13px] text-muted">{columns.map((c) => <th key={c.label} className={cx('bg-tile px-3 font-normal first:rounded-l-lg', right(c) ? 'text-right' : 'text-left')}>{c.label}</th>)}<th className="rounded-r-lg bg-tile px-3 text-right font-normal">Action</th></tr></thead>
              <tbody>
                {shown.map((r, i) => (
                  <motion.tr key={r.id} {...rise(i)} style={{ height: rowHeight }} onClick={() => open(r)} className={cx('cursor-pointer border-b border-line transition-colors duration-200 last:border-0 hover:bg-canvas active:bg-tile', rowTone[tone?.(r)])}>
                    {columns.map((c) => <td key={c.label} className={cx('px-3 leading-tight', right(c) && 'text-right tabular-nums', (['money', 'date', 'number', 'left'].includes(c.as) || c === main || c.sub) && 'whitespace-nowrap', c !== main && 'text-ink/80')}>{c === main ? <span className="font-medium">{show(c, r, data)}</span> : c.as || c.sub ? cell(c, r, data) : <span className="line-clamp-2">{show(c, r, data)}</span>}</td>)}
                    <td className="pr-2 pl-3"><span className="flex items-center justify-end gap-1">{next(r, 'outline')}<button type="button" className={link}>View</button>{can('edit') && <button type="button" className={link} onClick={(e) => { e.stopPropagation(); setForm({ record: r }) }}>Edit</button>}</span></td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          ) : (
            <ul className={cx('grid gap-1.5', across === 2 && 'grid-cols-2')}>
              {shown.map((r, i) => { const [first, second] = brief(r, data); return (
                <motion.li key={r.id} {...rise(i)} style={{ height: cardHeight }} onClick={() => open(r)} className={cx('flex min-w-0 cursor-pointer flex-col justify-between rounded-xl border border-line px-3 py-1.5 transition-colors duration-200 active:bg-tile', rowTone[tone?.(r)])}>
                  <div className="flex items-center justify-between gap-3"><button type="button" className={cx('min-w-0 cursor-pointer truncate text-left text-[15px] font-medium', focus)}>{show(main, r, data)}</button>{status && show(status, r, data)}</div>
                  <div className="flex items-end justify-between gap-2 text-[13px] leading-[1.35] text-muted"><span className="min-w-0"><span className="block truncate">{first}</span><span className="block truncate">{second}</span></span>{steps(r).length > 0 && <span className="flex shrink-0 gap-1.5">{next(r, 'outline')}</span>}</div>
                </motion.li>
              ) })}
            </ul>
          )}
        </div>
        <Pager at={at} size={size} total={rows.length} onPage={setPage} />
      </Card>

      <AnimatePresence>
        {view && (
          <Dialog key="view" title={show(main, view, data)} onClose={close} footer={<>{next(view)}{can('edit') && <Button small icon={Pencil} onClick={() => { close(); setForm({ record: view }) }}>Edit</Button>}{can('delete') && <Button small look="danger" icon={Trash2} onClick={() => askRemove(view)}>Delete</Button>}{!can('edit') && !can('delete') && !steps(view).length && <Button small onClick={close}>Close</Button>}</>}>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:gap-y-3">{[...rest.filter((c) => !c.listOnly), ...(details?.columns || [])].map((c) => <div key={c.label} className="min-w-0"><dt className="text-[13px] text-muted">{c.label}</dt><dd className="mt-0.5 font-medium break-words">{show(c, view, data)}</dd></div>)}</dl>
            {details?.more?.(view, data)}
          </Dialog>
        )}
        {form && <RecordForm key="form" list={list} one={one} fields={fields} defaults={defaults} check={check} record={form.record} title={form.record && formTitle?.(form.record, data)} onClose={() => setForm(null)} />}
        {removing && <Confirm key="remove" title={`Delete this ${one}?`} text="This cannot be undone." button="Delete" onYes={() => { remove(list, removing.id); toast('Deleted.') }} onClose={() => setRemoving(null)} />}
      </AnimatePresence>
    </div>
  )
}
