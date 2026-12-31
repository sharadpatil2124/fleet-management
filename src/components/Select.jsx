import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, ChevronDown } from 'lucide-react'
import { cx } from '../lib/format'
import { pop } from '../lib/motion'
import { inputClass } from './ui'

/** Animated dropdown. Works with mouse, touch and keyboard, and sits above dialogs. */
export function Select({ options, value, onChange, className, placeholder = 'Choose', ...p }) {
  const items = options.map((o) => (Array.isArray(o) ? o : [o, o]))
  const at = items.findIndex(([v]) => v === value)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [place, setPlace] = useState({})
  const button = useRef(null)
  const list = useRef(null)
  const typed = useRef({ text: '', time: 0 })
  const id = useId()

  const position = () => {
    const r = button.current.getBoundingClientRect()
    const below = window.innerHeight - r.bottom - 12
    const up = below < 220 && r.top > below
    // On a phone the field can be narrower than its choices, so the list may be wider than the field.
    const width = Math.max(r.width, Math.min(270, window.innerWidth - 24, items.some(([, text]) => String(text).length > 18) ? 270 : 0))
    setPlace({ up, style: { left: Math.max(12, Math.min(r.left, window.innerWidth - 12 - width)), width, maxHeight: Math.min(300, up ? r.top - 12 : below), ...(up ? { bottom: window.innerHeight - r.top + 6 } : { top: r.bottom + 6 }) } })
    return r.bottom > 0 && r.top < window.innerHeight
  }
  const show = () => {
    position()
    setActive(Math.max(0, at))
    setOpen(true)
  }
  const choose = (i) => { onChange(items[i][0]); setOpen(false); button.current.focus() }

  useLayoutEffect(() => {
    if (!open) return
    if (!list.current.matches(':popover-open')) list.current.showPopover()
  }, [open])
  useEffect(() => { if (open) list.current?.children[active]?.scrollIntoView({ block: 'nearest' }) }, [open, active])
  useEffect(() => {
    if (!open) return
    const inside = (e) => e.target instanceof window.Node && (list.current?.contains(e.target) || button.current?.contains(e.target))
    const away = (e) => !inside(e) && setOpen(false)
    // The list follows its field when the page or dialog scrolls, and closes once the field is out of sight.
    const follow = (e) => { if (!inside(e) && !position()) setOpen(false) }
    document.addEventListener('pointerdown', away)
    document.addEventListener('scroll', follow, true)
    window.addEventListener('resize', follow)
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('scroll', follow, true); window.removeEventListener('resize', follow) }
  }, [open])

  const onKeyDown = (e) => {
    const move = { ArrowDown: active + 1, ArrowUp: active - 1, Home: 0, End: items.length - 1 }[e.key]
    if (!open) { if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); show() } return }
    if (move !== undefined) { e.preventDefault(); setActive(Math.max(0, Math.min(items.length - 1, move))) }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(active) }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setOpen(false) }
    else if (e.key === 'Tab') setOpen(false)
    else if (e.key.length === 1) {
      const now = Date.now()
      typed.current = { text: (now - typed.current.time < 700 ? typed.current.text : '') + e.key.toLowerCase(), time: now }
      const hit = items.findIndex(([, text]) => String(text).toLowerCase().startsWith(typed.current.text))
      if (hit >= 0) setActive(hit)
    }
  }

  return (
    <span className={cx('relative block', className)}>
      <button ref={button} type="button" role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={`${id}list`} aria-activedescendant={open ? `${id}${active}` : undefined} onClick={() => (open ? setOpen(false) : show())} onKeyDown={onKeyDown} className={cx(inputClass, 'flex cursor-pointer items-center justify-between gap-2 text-left active:scale-[0.985] motion-reduce:transform-none', open && 'border-brand ring-3 ring-glow/20')} {...p}>
        <span className={cx('truncate', at < 0 && 'text-muted')}>{at < 0 ? placeholder : items[at][1]}</span>
        <ChevronDown className={cx('size-4 shrink-0 text-muted transition-transform duration-300 ease-smooth', open && 'rotate-180')} aria-hidden />
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul ref={list} id={`${id}list`} role="listbox" popover="manual" {...pop(place.up ? 6 : -6)} style={place.style} className="fixed inset-auto m-0 overflow-y-auto overscroll-contain rounded-xl border border-line bg-surface p-1.5 text-sm font-normal text-ink shadow-pop">
            {items.map(([v, text], i) => (
              <li key={v} id={`${id}${i}`} role="option" aria-selected={i === at} onClick={() => choose(i)} onPointerMove={() => i !== active && setActive(i)} className={cx('flex min-h-10 cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 transition-colors duration-150', i === active && 'bg-tile', i === at && 'font-medium')}>{text}{i === at && <Check className="size-4 shrink-0 text-ink" aria-hidden />}</li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </span>
  )
}
