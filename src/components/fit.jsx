import { useLayoutEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { IconButton } from './ui'

/**
 * Measures a box, so a list can show exactly as many lines as fit and nothing has to scroll.
 * The box needs a height that does not depend on its content, such as `min-h-0 flex-1 basis-0`.
 */
export function useSize() {
  const ref = useRef(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  useLayoutEffect(() => {
    const el = ref.current
    const read = () => setSize((s) => (s.width === el.clientWidth && s.height === el.clientHeight ? s : { width: el.clientWidth, height: el.clientHeight }))
    read()
    const watch = new ResizeObserver(read)
    watch.observe(el)
    return () => watch.disconnect()
  }, [])
  return [ref, size]
}
/** How many lines of one height fit, never fewer than `min`. */
export const linesIn = (height, line, { gap = 0, min = 2 } = {}) => Math.max(min, Math.floor((height + gap) / (line + gap)))

/** The part of a list on one page. A page that no longer exists falls back to the last one. */
export function pageOf(rows, page, size) {
  const at = Math.min(page, Math.max(0, Math.ceil(rows.length / size) - 1))
  return { at, shown: rows.slice(at * size, (at + 1) * size) }
}
/** "1–7 of 24" with buttons for the previous and next page. */
export function Pager({ at, size, total, onPage }) {
  return (
    <div className="flex h-9 shrink-0 items-center justify-between gap-3 pl-1.5 text-[13px] text-muted">
      <span className="tabular-nums">{total ? `${at * size + 1}–${Math.min(total, (at + 1) * size)} of ${total}` : ''}</span>
      {total > size && <span className="flex gap-1"><IconButton icon={ChevronLeft} label="Previous page" disabled={!at} onClick={() => onPage(at - 1)} className="size-9" /><IconButton icon={ChevronRight} label="Next page" disabled={(at + 1) * size >= total} onClick={() => onPage(at + 1)} className="size-9" /></span>}
    </div>
  )
}
