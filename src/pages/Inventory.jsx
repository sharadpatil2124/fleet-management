import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence } from 'motion/react'
import { AlertTriangle, ArrowUpFromLine, Boxes, IndianRupee, Plus } from 'lucide-react'
import { ListPage } from '../components/ListPage'
import { RecordForm } from '../components/RecordForm'
import { Button, PageHead, Stats, Status, Tabs, ViewOnly } from '../components/ui'
import { totals, vehicleName, vehicleOptions } from '../lib/fleet'
import { day, fmtDate, inr } from '../lib/format'
import { amountOf, inStock, itemOf, lowItems, stockBook, stockStatus, stockValue } from '../lib/stock'
import { useAccess, useData } from '../store/store'

const categories = ['Oil and fluids', 'Filters', 'Brakes', 'Tyres', 'Electrical', 'Other']
const units = [['piece', 'Pieces'], ['set', 'Sets'], ['litre', 'Litres'], ['kg', 'Kilograms']]
const whole = (qty, unit) => ['litre', 'kg'].includes(unit) || Number.isInteger(Number(qty || 0))

const itemFields = [
  { name: 'name', label: 'Item name', required: true, placeholder: 'Brake pad set' }, { name: 'category', label: 'Category', required: true, options: categories },
  { name: 'unit', label: 'Counted in', required: true, options: units }, { name: 'min', label: 'Minimum stock', type: 'number', required: true },
  { name: 'price', label: 'Price for one (₹)', type: 'number', required: true }, { name: 'opening', label: 'Opening stock', type: 'number' },
]
const itemColumns = [
  { label: 'Item', get: (r) => r.name }, { label: 'Category', get: (r) => r.category }, { label: 'In stock', get: (r, data) => amountOf(inStock(data, r.id), r.unit) },
  { label: 'Minimum', get: (r) => amountOf(r.min, r.unit) }, { label: 'Average price', get: (r, data) => stockBook(data).items[r.id].price, as: 'money' },
  { label: 'Status', get: (r, data) => stockStatus(data, r), as: 'status' },
]
const itemFilter = { label: 'Status', all: 'All items', options: ['In stock', 'Low stock', 'Out of stock'], get: (r, data) => stockStatus(data, r) }
const checkItem = (v, data) => {
  if (data.items.some((i) => i.id !== v.id && i.name.trim().toLowerCase() === v.name.trim().toLowerCase())) return { name: 'This item is already added.' }
  if (!whole(v.opening, v.unit)) return { opening: 'Enter a whole number.' }
  const before = v.id && itemOf(data, v.id)
  return before && inStock(data, v.id) - before.opening + Number(v.opening || 0) < 0 ? { opening: 'More than this has already been used.' } : {}
}
const itemInUse = (r, data) => (data.stock.some((m) => m.item === r.id) ? 'This item has stock entries, so it cannot be deleted.' : '')
const movesOf = (data, id) => data.stock.filter((m) => m.item === id).sort((a, b) => b.date.localeCompare(a.date) || Number(b.id.slice(2)) - Number(a.id.slice(2)))
const itemDetails = {
  columns: [{ label: 'Stock value', get: (r, data) => inStock(data, r.id) * stockBook(data).items[r.id].price, as: 'money' }],
  more: (r, data) => {
    const last = movesOf(data, r.id).slice(0, 5)
    return (
      <div className="mt-3 rounded-xl bg-tile px-3.5 py-2.5 text-sm">
        <h3 className="font-semibold">Latest entries</h3>
        {last.length ? <ul className="mt-1 divide-y divide-line">{last.map((m) => <li key={m.id} className="flex items-center gap-3 py-1.5"><span className="w-18 shrink-0 font-medium">{amountOf(m.qty, r.unit)}</span><span className="min-w-0 flex-1 truncate text-[13px] text-muted">{fmtDate(m.date)}, {m.vehicle ? vehicleName(data, m.vehicle) : m.supplier || 'No supplier'}</span><Status value={m.type} /></li>)}</ul> : <p className="mt-1 text-muted">No stock added or used yet.</p>}
      </div>
    )
  },
}

const moveColumns = [
  { label: 'Item', get: (r, data) => itemOf(data, r.item)?.name }, { label: 'Date', get: (r) => r.date, as: 'date' }, { label: 'Quantity', get: (r, data) => amountOf(r.qty, itemOf(data, r.item)?.unit) },
  { label: 'Vehicle or supplier', get: (r, data) => (r.vehicle ? vehicleName(data, r.vehicle) : r.supplier) }, { label: 'Amount', get: (r, data) => stockBook(data).amount[r.id], as: 'money' },
  { label: 'Entry', get: (r) => r.type, as: 'status' },
]
const moveFilter = { label: 'Entry', all: 'All entries', options: ['Stock in', 'Stock out'], get: (r) => r.type }
const moveInUse = (r, data) => (r.type === 'Stock in' && inStock(data, r.item) < r.qty ? 'Some of this stock has already been used, so this entry cannot be deleted.' : '')

const date = { name: 'date', label: 'Date', type: 'date', required: true }
const moveFields = {
  'Stock in': [{ name: 'qty', label: 'Quantity', type: 'number', required: true }, { name: 'price', label: 'Price for one (₹)', type: 'number', required: true }, date, { name: 'supplier', label: 'Supplier' }],
  'Stock out': [{ name: 'qty', label: 'Quantity', type: 'number', required: true }, { name: 'vehicle', label: 'Vehicle', required: true, options: vehicleOptions }, date, { name: 'note', label: 'Note' }],
}
const checkMove = (v, data) => {
  const { unit } = itemOf(data, v.item)
  const left = inStock(data, v.item)
  return {
    ...(v.date > day() && { date: 'The date cannot be in the future.' }),
    ...(!whole(v.qty, unit) ? { qty: 'Enter a whole number.' } : v.type === 'Stock out' && Number(v.qty) > left && { qty: `Only ${amountOf(left, unit)} in stock.` }),
  }
}
/** The two short lines of a card on small screens. */
const itemBrief = (r, data) => [`${amountOf(inStock(data, r.id), r.unit)} in stock`, `Minimum ${r.min}, ${inr(stockBook(data).items[r.id].price)} each`]
const moveBrief = (r, data) => [`${amountOf(r.qty, itemOf(data, r.item)?.unit)}, ${fmtDate(r.date)}`, `${inr(stockBook(data).amount[r.id])}, ${r.vehicle ? vehicleName(data, r.vehicle) : r.supplier || 'no supplier'}`]

export default function Inventory() {
  const data = useData()
  const access = useAccess('/inventory')
  const [params] = useSearchParams()
  const [tab, setTab] = useState('items')
  const [adding, setAdding] = useState(false)
  const [move, setMove] = useState(null)
  // A link from search or reminders opens an item, so show the items tab.
  const linked = params.get('open')?.startsWith('I-')
  useEffect(() => { if (linked) setTab('items') }, [linked])

  const low = lowItems(data).length
  const out = data.items.filter((i) => inStock(data, i.id) <= 0).length
  const used = totals(data, { from: day(-29) }).parts
  const step = (r) => [
    inStock(data, r.id) > 0 && { label: 'Use', run: () => setMove({ item: r, type: 'Stock out' }) },
    { label: 'Add stock', run: () => setMove({ item: r, type: 'Stock in' }) },
  ]
  const tabs = <Tabs label="Inventory" value={tab} onChange={setTab} options={[['items', 'Items'], ['history', 'Stock history']]} />
  return (
    <>
      <PageHead title="Inventory" text="Spare parts and supplies: what you have, what came in and where it was used.">{access === 'view' ? <ViewOnly /> : <Button look="primary" icon={Plus} onClick={() => setAdding(true)}>Add item</Button>}</PageHead>
      <Stats items={[
        { label: 'Items', icon: Boxes, value: data.items.length, note: `${data.items.length - low} well stocked` }, { label: 'Low stock', icon: AlertTriangle, value: low, note: out ? `${out} out of stock` : 'None out of stock', tone: out ? 'bad' : undefined },
        { label: 'Stock value', icon: IndianRupee, value: stockValue(data), format: inr, note: 'At average price' }, { label: 'Used, 30 days', icon: ArrowUpFromLine, value: used, format: inr, note: 'Fitted to vehicles' },
      ]} />
      {tab === 'items'
        ? <ListPage key="items" head={false} tabs={tabs} brief={itemBrief} title="Items" list="items" one="item" fields={itemFields} columns={itemColumns} filter={itemFilter} check={checkItem} inUse={itemInUse} details={itemDetails} step={step} />
        : <ListPage key="history" head={false} tabs={tabs} brief={moveBrief} title="Stock history" list="stock" one="stock entry" fields={[]} columns={moveColumns} filter={moveFilter} inUse={moveInUse} allow={['delete']} details={{ columns: [{ label: 'Note', get: (r) => r.note }] }} />}
      <AnimatePresence>
        {adding && <RecordForm key="add" list="items" one="item" fields={itemFields} check={checkItem} onClose={() => setAdding(false)} />}
        {move && <RecordForm key="move" list="stock" one="stock entry" title={`${move.type === 'Stock in' ? 'Add stock' : 'Use stock'}: ${move.item.name}`} done={move.type === 'Stock in' ? 'Stock added.' : 'Stock used. Its cost now counts for that vehicle.'} fields={moveFields[move.type]} defaults={{ item: move.item.id, type: move.type, date: day(), ...(move.type === 'Stock in' && { price: Math.round(stockBook(data).items[move.item.id].price) }) }} check={checkMove} onClose={() => setMove(null)} />}
      </AnimatePresence>
    </>
  )
}
