import { useId, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { cx } from '../lib/format'
import { quick } from '../lib/motion'
import { toast, useData, useStore } from '../store/store'
import { Dialog } from './Dialog'
import { Select } from './Select'
import { Button, inputClass } from './ui'

/**
 * The add and edit form for every page. `fields` describes what to ask: `addOnly` leaves a field out when editing,
 * `hint` is a short note under it, and then(value) returns other values to fill in with it.
 * `title`, `button` and `done` replace the usual heading, button and message; `intro` goes above the form.
 */
export function RecordForm({ list, one, fields: all, record, defaults, check, title, intro, button = 'Save', done, onClose }) {
  const fields = record ? all.filter((f) => !f.addOnly) : all
  const data = useData()
  const save = useStore((s) => s.save)
  const [values, setValues] = useState(() => ({ ...Object.fromEntries(fields.map((f) => [f.name, f.start ?? ''])), ...defaults, ...record }))
  const [errors, setErrors] = useState({})
  const id = useId()

  const submit = (e) => {
    e.preventDefault()
    const found = {}
    for (const f of fields) {
      const v = values[f.name]
      if (f.required && (v === '' || v == null)) found[f.name] = `${f.options ? 'Choose' : 'Enter'} ${f.label.toLowerCase()}.`
      else if (f.type === 'number' && v !== '' && !(Number(v) > 0)) found[f.name] = 'Enter a number above zero.'
    }
    Object.assign(found, Object.fromEntries(Object.entries(check?.(values, data) || {}).filter(([k]) => !found[k])))
    setErrors(found)
    const first = fields.find((f) => found[f.name])
    if (first) return document.getElementById(id + first.name)?.focus()
    save(list, { ...values, ...Object.fromEntries(fields.filter((f) => f.type === 'number').map((f) => [f.name, Number(values[f.name] || 0)])) })
    toast((typeof done === 'function' ? done(values) : done) || (record ? 'Changes saved.' : `New ${one} saved.`))
    onClose()
  }

  return (
    <Dialog title={title || (record ? `Edit ${one}` : `Add ${one}`)} onClose={onClose} footer={<><Button look="primary" type="submit" form={`${id}form`}>{button}</Button><Button onClick={onClose}>Cancel</Button></>}>
      {intro && <p className="mb-3 rounded-xl bg-tile px-3.5 py-2 text-sm">{intro}</p>}
      <form id={`${id}form`} onSubmit={submit} noValidate className="grid grid-cols-2 gap-x-3 gap-y-2.5 sm:gap-4 sm:short:gap-y-2.5">
        {fields.map((f) => {
          const error = errors[f.name]
          const p = { id: id + f.name, value: values[f.name], 'aria-invalid': !!error || undefined, 'aria-describedby': error ? `${id}${f.name}-e` : f.hint ? `${id}${f.name}-h` : undefined }
          const set = (v) => { setValues((s) => ({ ...s, [f.name]: v, ...f.then?.(v) })); setErrors((s) => ({ ...s, [f.name]: undefined })) }
          return (
            <div key={f.name} className={cx('min-w-0', f.wide && 'col-span-2')}>
              <label htmlFor={p.id} className="mb-1 block truncate text-[13px] font-medium sm:text-sm">{f.label}{!f.required && <span className="font-normal text-muted"> (optional)</span>}</label>
              {f.options
                ? <Select {...p} onChange={set} options={[...(f.required ? [] : [['', 'None']]), ...(typeof f.options === 'function' ? f.options(data) : f.options)]} />
                : <input {...p} type={f.type === 'date' ? 'date' : f.type === 'number' ? 'number' : 'text'} step="any" inputMode={f.type === 'number' ? 'decimal' : f.inputMode} placeholder={f.placeholder} onChange={(e) => set(e.target.value)} className={inputClass} />}
              {f.hint && !error && <p id={`${id}${f.name}-h`} className="pt-1 text-[13px] text-muted">{f.hint}</p>}
              <AnimatePresence initial={false}>{error && <motion.p id={`${id}${f.name}-e`} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={quick} className="overflow-hidden text-[13px] text-bad"><span className="block pt-1">{error}</span></motion.p>}</AnimatePresence>
            </div>
          )
        })}
      </form>
    </Dialog>
  )
}
