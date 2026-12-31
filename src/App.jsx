import { useEffect, useLayoutEffect } from 'react'
import { MotionConfig } from 'motion/react'
import { Link, Navigate, Route, Routes } from 'react-router-dom'
import { Lock } from 'lucide-react'
import { Toasts } from './components/Dialog'
import { PageHead } from './components/ui'
import { day } from './lib/format'
import Layout from './layout/Layout'
import Compliance from './pages/Compliance'
import Dashboard from './pages/Dashboard'
import Drivers from './pages/Drivers'
import Expenses from './pages/Expenses'
import Fuel from './pages/Fuel'
import Inventory from './pages/Inventory'
import Login from './pages/Login'
import Maintenance from './pages/Maintenance'
import Payments from './pages/Payments'
import Reports from './pages/Reports'
import Trips from './pages/Trips'
import Vehicles from './pages/Vehicles'
import { useAccess, useRole, useStore } from './store/store'

const routes = { '/': Dashboard, '/trips': Trips, '/vehicles': Vehicles, '/inventory': Inventory, '/drivers': Drivers, '/compliance': Compliance, '/fuel': Fuel, '/maintenance': Maintenance, '/payments': Payments, '/expenses': Expenses, '/reports': Reports }

/** Opens a page only for roles that have it. */
function Guard({ path, page: Page }) {
  const role = useRole()
  if (useAccess(path)) return <Page />
  return <><PageHead title="This page is not in your workspace" text={`You are signed in as ${role.name}. Sign in with another role to open it.`} /><p className="flex flex-col items-center gap-4 rounded-2xl border border-line bg-surface px-5 py-16 text-sm text-muted shadow-card"><Lock className="size-7 text-muted" aria-hidden /><Link to="/" className="font-medium text-deep underline underline-offset-3">Go to your dashboard</Link></p></>
}

export default function App() {
  const { role, dark } = useStore()
  useLayoutEffect(() => { document.documentElement.classList.toggle('dark', dark) }, [dark])
  // Checks for a new day every half minute, and when the window is opened again, so alerts never show yesterday's days left.
  useEffect(() => {
    const check = () => { if (useStore.getState().today !== day()) useStore.setState({ today: day() }) }
    const timer = setInterval(check, 30000)
    document.addEventListener('visibilitychange', check)
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', check) }
  }, [])
  return (
    <MotionConfig reducedMotion="user">
      {!role ? <Login /> : (
        <Routes>
          <Route element={<Layout />}>
            {Object.entries(routes).map(([path, page]) => <Route key={path} path={path} element={<Guard path={path} page={page} />} />)}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      )}
      <Toasts />
    </MotionConfig>
  )
}
