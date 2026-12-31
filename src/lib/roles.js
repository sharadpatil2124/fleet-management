import { Calculator, ShieldCheck, Wrench } from 'lucide-react'

/** Demo password for every role. */
export const PASSWORD = 'demo@123'

/**
 * The three workspaces. `pages` lists what a role can open, in menu order; anything missing is closed.
 *   all  = add, edit and delete
 *   edit = add and edit
 *   view = look only
 * `money` shows trip income and profit. `alerts` chooses which reminders the role gets.
 */
export const roles = {
  admin: {
    name: 'Admin', text: 'Full control', icon: ShieldCheck, person: 'Arjun Mehta', email: 'admin@fleet.com', money: true,
    pages: { '/': 'all', '/trips': 'all', '/vehicles': 'all', '/inventory': 'all', '/drivers': 'all', '/compliance': 'all', '/fuel': 'all', '/maintenance': 'all', '/payments': 'all', '/expenses': 'all', '/reports': 'all' },
    alerts: ['/compliance', '/maintenance', '/inventory', '/payments'],
  },
  operator: {
    name: 'Operator', text: 'Trips & stock', icon: Wrench, person: 'Kiran Shinde', email: 'operator@fleet.com', money: false,
    pages: { '/': 'view', '/trips': 'edit', '/vehicles': 'view', '/inventory': 'edit', '/drivers': 'view', '/compliance': 'edit', '/fuel': 'edit', '/maintenance': 'edit' },
    alerts: ['/compliance', '/maintenance', '/inventory'],
  },
  accountant: {
    name: 'Accountant', text: 'Costs & payments', icon: Calculator, person: 'Neha Kulkarni', email: 'accounts@fleet.com', money: true,
    pages: { '/': 'view', '/payments': 'edit', '/expenses': 'edit', '/reports': 'view', '/inventory': 'view', '/fuel': 'view', '/maintenance': 'view' },
    alerts: ['/payments'],
  },
}
