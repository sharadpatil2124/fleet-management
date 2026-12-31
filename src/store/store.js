import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { sampleData } from '../data/sample'
import { splitDocs } from '../lib/compliance'
import { day } from '../lib/format'
import { roles } from '../lib/roles'

const prefix = { vehicles: 'V', drivers: 'D', trips: 'T', fuel: 'F', services: 'S', expenses: 'E', items: 'I', stock: 'M', documents: 'C' }
const SESSION = 'fleet-session'
/** Adds new records to a list and gives each one the next number. */
const add = (list, rows, records) => {
  const last = Math.max(100, ...rows.map((r) => Number(r.id.split('-')[1])))
  return [...rows, ...records.map((r, i) => ({ ...r, id: `${prefix[list]}-${last + 1 + i}` }))]
}
const fresh = () => ({ data: sampleData(), changed: false, madeOn: day() })

/** All app data. Replace save and remove with API calls when the backend is ready. */
export const useStore = create(
  persist(
    (set) => ({
      ...fresh(),
      role: null,
      keep: true,
      dark: false,
      /** Today's date. App keeps it current, so days left and alerts move on by themselves. */
      today: day(),
      /** Without `keep`, the role is forgotten when the browser is closed. */
      signIn: (role, keep) => { sessionStorage.setItem(SESSION, '1'); set({ role, keep }) },
      signOut: () => set({ role: null }),
      toggleDark: () => set((s) => ({ dark: !s.dark })),
      /** Adds a record, or updates it when it already has an id. A new vehicle or driver also gets its compliance documents. */
      save: (list, record) => set((s) => {
        const rows = s.data[list]
        if (record.id) return { changed: true, data: { ...s.data, [list]: rows.map((r) => (r.id === record.id ? { ...r, ...record } : r)) } }
        const { record: own, documents } = splitDocs(list, record)
        const updated = add(list, rows, [own])
        const owner = updated.at(-1).id
        return { changed: true, data: { ...s.data, documents: add('documents', s.data.documents, documents.map((d) => ({ ...d, owner }))), [list]: updated } }
      }),
      /** Deleting a vehicle or driver also deletes its documents. */
      remove: (list, id) => set((s) => ({ changed: true, data: { ...s.data, documents: s.data.documents.filter((d) => d.owner !== id), [list]: s.data[list].filter((r) => r.id !== id) } })),
      reset: () => set(fresh()),
    }),
    {
      name: 'fleet-demo',
      version: 3,
      // Data saved by an earlier demo has no compliance documents, so it is replaced by the new sample. The sign-in stays.
      migrate: ({ role, keep, dark }) => ({ role, keep, dark }),
      partialize: ({ data, changed, madeOn, role, keep, dark }) => ({ data, changed, madeOn, role, keep, dark }),
      merge: (saved, current) => {
        const user = { role: roles[saved?.role] && (saved.keep || sessionStorage.getItem(SESSION)) ? saved.role : null, keep: saved?.keep ?? true, dark: !!saved?.dark }
        // Sample data nobody has touched is rebuilt each day so its dates stay current.
        return saved?.data && (saved.changed || saved.madeOn === day()) ? { ...current, ...saved, ...user } : { ...current, ...user }
      },
    },
  ),
)
export const useData = () => useStore((s) => s.data)
/** The signed-in role, and what it may do on a page: 'all', 'edit', 'view' or nothing. */
export const useRole = () => roles[useStore((s) => s.role)]
export const useAccess = (page) => useRole()?.pages[page]

let n = 0
export const useToasts = create((set) => ({
  items: [],
  close: (id) => set((s) => ({ items: s.items.filter((t) => t.id !== id) })),
  push: (text, tone) => {
    const id = ++n
    set((s) => ({ items: [...s.items.slice(-1), { id, text, tone }] }))
    setTimeout(() => useToasts.getState().close(id), tone === 'bad' ? 7000 : 3500)
  },
}))
export const toast = (text, tone = 'good') => useToasts.getState().push(text, tone)
