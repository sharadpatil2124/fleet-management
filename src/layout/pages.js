import { BarChart3, Boxes, FileCheck, Fuel, HandCoins, LayoutGrid, ReceiptText, Route, Truck, Users, Wrench } from 'lucide-react'

const pages = {
  '/': ['Dashboard', LayoutGrid], '/trips': ['Trips', Route], '/vehicles': ['Vehicles', Truck], '/inventory': ['Inventory', Boxes], '/drivers': ['Drivers', Users], '/compliance': ['Compliance', FileCheck],
  '/fuel': ['Fuel', Fuel], '/maintenance': ['Maintenance', Wrench], '/payments': ['Payments', HandCoins], '/expenses': ['Expenses', ReceiptText], '/reports': ['Reports', BarChart3],
}
/** The menu of one role, as [address, name, icon]. */
export const pagesFor = (role) => Object.keys(role.pages).map((to) => [to, ...pages[to]])
