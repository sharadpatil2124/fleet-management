import { num } from './format'

const books = new WeakMap()
/**
 * Works out the stock of every item from its opening stock and all entries, so it can never disagree with the history.
 * Parts are valued at their average price: buying more moves the average, and using a part takes it out at that average.
 */
export function stockBook(data) {
  if (books.has(data)) return books.get(data)
  const items = Object.fromEntries(data.items.map((i) => [i.id, { qty: Number(i.opening || 0), price: i.price }]))
  const amount = {}
  for (const m of [...data.stock].sort((a, b) => Number(a.id.slice(2)) - Number(b.id.slice(2)))) {
    const item = items[m.item]
    if (!item) continue
    if (m.type === 'Stock in') {
      amount[m.id] = m.qty * m.price
      item.price = (item.qty * item.price + amount[m.id]) / (item.qty + m.qty)
      item.qty = round(item.qty + m.qty)
    } else {
      amount[m.id] = m.qty * item.price
      item.qty = round(item.qty - m.qty)
    }
  }
  const book = { items, amount }
  books.set(data, book)
  return book
}
const round = (v) => Math.round(v * 100) / 100

export const itemOf = (data, id) => data.items.find((i) => i.id === id)
export const inStock = (data, id) => stockBook(data).items[id]?.qty ?? 0
export const stockStatus = (data, item) => { const qty = inStock(data, item.id); return qty <= 0 ? 'Out of stock' : qty < item.min ? 'Low stock' : 'In stock' }
export const lowItems = (data) => data.items.filter((i) => stockStatus(data, i) !== 'In stock').sort((a, b) => inStock(data, a.id) / a.min - inStock(data, b.id) / b.min)
/** 1 piece, 4 pieces, 30 litres. */
export const amountOf = (qty, unit) => `${num(qty)} ${unit}${qty === 1 ? '' : 's'}`
export const stockValue = (data) => Object.values(stockBook(data).items).reduce((t, i) => t + i.qty * i.price, 0)
