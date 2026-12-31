import { useEffect, useLayoutEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CheckCircle2, X, XCircle } from 'lucide-react'
import { quick, smooth, spring } from '../lib/motion'
import { useToasts } from '../store/store'
import { Button, IconButton } from './ui'

/** One dialog for forms, details and questions. Wrap it in AnimatePresence so it also closes smoothly. */
export function Dialog({ title, onClose, children, footer }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    el.showModal()
    el.lastElementChild.focus()
    return () => el.close()
  }, [])
  return (
    <dialog ref={ref} aria-label={title} onKeyDown={(e) => { if (e.key === 'Escape' && !e.defaultPrevented) { e.preventDefault(); onClose() } }} onCancel={(e) => { e.preventDefault(); onClose() }} onClose={() => { if (!ref.current?.open) onClose() }} className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 text-ink backdrop:bg-transparent open:flex open:items-end open:justify-center sm:open:items-center">
      <motion.div aria-hidden onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={quick} className="absolute inset-0 bg-black/30 backdrop-blur-[2px]" />
      <motion.div tabIndex={-1} initial={{ opacity: 0, y: 36, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 24, scale: 0.98, transition: quick }} transition={smooth} className="relative flex outline-none max-h-[97dvh] w-full flex-col overflow-hidden rounded-t-2xl bg-surface shadow-pop sm:w-[min(600px,calc(100vw-32px))] sm:rounded-2xl">
        <header className="flex items-center justify-between gap-3 border-b border-line py-1.5 pr-2 pl-4 sm:pl-5"><h2 className="min-w-0 text-lg font-semibold tracking-tight break-words">{title}</h2><IconButton icon={X} label="Close" onClick={onClose} /></header>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3 sm:px-5 sm:py-4">{children}</div>
        {footer && <footer className="flex flex-wrap gap-2 border-t border-line bg-canvas px-4 py-2.5 pb-[max(10px,env(safe-area-inset-bottom))] sm:px-5">{footer}</footer>}
      </motion.div>
    </dialog>
  )
}

export function Confirm({ title, text, button, onYes, onClose }) {
  return <Dialog title={title} onClose={onClose} footer={<><Button look="danger" onClick={() => { onClose(); onYes() }}>{button}</Button><Button onClick={onClose}>Cancel</Button></>}><p className="text-sm">{text}</p></Dialog>
}

export function Toasts() {
  const { items, close } = useToasts()
  const ref = useRef(null)
  useEffect(() => {
    // Opened again for each new message so it always sits above an open dialog.
    if (!items.length) return
    if (ref.current.matches(':popover-open')) ref.current.hidePopover()
    ref.current.showPopover()
  }, [items])
  return (
    <div ref={ref} popover="manual" role="status" className="pointer-events-none fixed inset-x-4 top-auto bottom-22 m-0 mx-auto w-auto max-w-md overflow-visible bg-transparent p-0 lg:right-6 lg:bottom-6 lg:left-auto lg:mx-0 lg:w-96">
      <AnimatePresence initial={false}>
        {items.map((t) => (
          <motion.div key={t.id} layout initial={{ opacity: 0, y: 24, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.95, transition: quick }} transition={spring} className="pointer-events-auto mt-2 flex items-center gap-3 rounded-xl border border-glow/50 bg-surface py-1 pr-1 pl-4 text-sm text-ink shadow-pop">
            {t.tone === 'bad' ? <XCircle className="size-5 shrink-0 text-bad" aria-hidden /> : <CheckCircle2 className="size-5 shrink-0 text-good" aria-hidden />}
            <p className="min-w-0 flex-1 py-1.5">{t.text}</p>
            <IconButton icon={X} label="Dismiss" onClick={() => close(t.id)} />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
