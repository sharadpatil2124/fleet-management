const pad = (n) => String(n).padStart(2, '0')

/** ISO date `n` days from today. */
export const day = (n = 0) => {
  const x = new Date()
  x.setDate(x.getDate() + n)
  return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`
}
export const daysUntil = (iso) => Math.round((new Date(`${iso}T00:00`) - new Date(`${day()}T00:00`)) / 86400000)
export const fmtDate = (iso) => (iso ? new Date(`${iso}T00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '')
export const num = (v) => Number(v || 0).toLocaleString('en-IN', { maximumFractionDigits: 1 })
export const inr = (v) => `${v < 0 ? '−' : ''}₹${Math.abs(Math.round(v || 0)).toLocaleString('en-IN')}`
/** Short rupees for chart axes: ₹40K, ₹2.5 L. */
export const inrShort = (v) => {
  const n = Math.abs(v)
  return `${v < 0 ? '−' : ''}₹${n >= 1e5 ? `${+(n / 1e5).toFixed(1)} L` : n >= 1000 ? `${Math.round(n / 1000)}K` : n}`
}
export const sum = (rows, get) => rows.reduce((t, r) => t + Number(get(r) || 0), 0)
export const cx = (...c) => c.filter(Boolean).join(' ')
