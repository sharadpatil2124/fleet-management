import { kinds, periodStart } from '../lib/compliance'
import { day } from '../lib/format'

const row = (keys, prefix) => (values, i) => ({ id: `${prefix}-${101 + i}`, ...Object.fromEntries(keys.map((k, n) => [k, values[n]])) })

const vehicles = () => [
  ['MH 12 AB 4521', 'Tata Signa 2823', 'Truck', 18],
  ['MH 12 CD 7834', 'Ashok Leyland 2820', 'Truck', 18],
  ['MH 14 EF 1290', 'BharatBenz 3523', 'Truck', 25],
  ['MH 14 GH 6677', 'Tata Prima 4028', 'Trailer', 32],
  ['MH 12 JK 3305', 'Eicher Pro 3015', 'Truck', 10],
  ['MH 14 LM 9182', 'Mahindra Bolero Pickup', 'Pickup', 1.5],
].map(row(['number', 'model', 'type', 'capacity'], 'V'))

const drivers = () => [
  ['Ramesh Jadhav', '9870011001', 'No'],
  ['Imran Shaikh', '9870011002', 'No'],
  ['Suresh Pawar', '9870011003', 'No'],
  ['Vijay Kamble', '9870011004', 'No'],
  ['Anil Gaikwad', '9870011005', 'Yes'],
  ['Santosh More', '9870011006', 'No'],
].map(row(['name', 'phone', 'onLeave'], 'D'))

// days from today until each document ends, with its number and who issued it
const documents = () => [
  ['insurance', 'V-101', 210, 'POL-4821370', 'New India Assurance'], ['fitness', 'V-101', 160, 'FC-MH12-88412', 'RTO Pune'], ['puc', 'V-101', 7, 'PUC-556120', 'Shree PUC Centre, Chakan'],
  ['insurance', 'V-102', 12, 'POL-4790215', 'New India Assurance'], ['fitness', 'V-102', 300, 'FC-MH12-90277', 'RTO Pune'], ['puc', 'V-102', 95, 'PUC-561904', 'Shree PUC Centre, Chakan'],
  ['insurance', 'V-103', 95, 'POL-4802266', 'National Insurance'], ['fitness', 'V-103', 140, 'FC-MH14-31958', 'RTO Pimpri-Chinchwad'], ['puc', 'V-103', 130, 'PUC-564387', 'Om PUC Centre, Bhosari'],
  ['insurance', 'V-104', 240, 'POL-4835541', 'National Insurance'], ['fitness', 'V-104', -4, 'FC-MH14-27640', 'RTO Pimpri-Chinchwad'], ['puc', 'V-104', 60, 'PUC-559873', 'Om PUC Centre, Bhosari'],
  ['insurance', 'V-105', 180, 'POL-4816093', 'New India Assurance'], ['fitness', 'V-105', 75, 'FC-MH12-85136', 'RTO Pune'], ['puc', 'V-105', 150, 'PUC-565710', 'Shree PUC Centre, Chakan'],
  ['insurance', 'V-106', 320, 'POL-4851187', 'National Insurance'], ['fitness', 'V-106', 210, 'FC-MH14-36025', 'RTO Pimpri-Chinchwad'], ['puc', 'V-106', -2, 'PUC-554019', 'Om PUC Centre, Bhosari'],
  ['licence', 'D-101', 640, 'MH12 20110045210', 'RTO Pune'], ['licence', 'D-102', 410, 'MH12 20130078341', 'RTO Pune'], ['licence', 'D-103', 15, 'MH14 20090012904', 'RTO Pimpri-Chinchwad'],
  ['licence', 'D-104', 900, 'MH14 20150066772', 'RTO Pimpri-Chinchwad'], ['licence', 'D-105', 2, 'MH12 20120033058', 'RTO Pune'], ['licence', 'D-106', 760, 'MH14 20160091823', 'RTO Pimpri-Chinchwad'],
].map(([kind, owner, left, number, issuer], i) => ({ id: `C-${101 + i}`, kind, owner, number, issuer, issued: periodStart(day(left), kinds[kind].months), expires: day(left) }))

// from, to, km, freight, customer, load
const routes = [
  ['Pune', 'Nagpur', 720, 52000, 'Konkan Cement', 'Cement bags'],
  ['Pune', 'Mumbai', 150, 16500, 'Nirmal Foods', 'Packed food'],
  ['Pune', 'Hyderabad', 560, 44000, 'Godavari Steel', 'Steel coils'],
  ['Pune', 'Nashik', 210, 19500, 'Metro Traders', 'Machine parts'],
  ['Pune', 'Surat', 420, 35000, 'Shree Textiles', 'Cloth rolls'],
  ['Pune', 'Goa', 450, 37500, 'Nirmal Foods', 'Packed food'],
]
const trip = (date, r, v, status) => ({ date, customer: r[4], from: r[0], to: r[1], load: r[5], vehicle: `V-${101 + v}`, driver: `D-${101 + v}`, km: r[2], freight: r[3], status })

// the opening stock is what the store held six months ago
const items = () => [
  ['Engine oil 15W-40', 'Oil and fluids', 'litre', 40, 320, 60], ['Coolant', 'Oil and fluids', 'litre', 20, 210, 40],
  ['Oil filter', 'Filters', 'piece', 5, 650, 8], ['Air filter', 'Filters', 'piece', 3, 1450, 4],
  ['Brake pad set', 'Brakes', 'set', 3, 3200, 5], ['Tyre 295/90 R20', 'Tyres', 'piece', 4, 21000, 4],
  ['Battery 12V 150Ah', 'Electrical', 'piece', 1, 11500, 2], ['Headlight bulb', 'Electrical', 'piece', 10, 180, 24],
].map(row(['name', 'category', 'unit', 'min', 'price', 'opening'], 'I'))

// day, item number, quantity, then the vehicle for stock out, or the price and supplier for stock in
const stock = () => [
  [-128, 1, 20, 'V-104'], [-127, 3, 1, 'V-104'], [-112, 1, 60, 325, 'Pune Auto Spares'], [-96, 5, 1, 'V-105'], [-88, 1, 22, 'V-101'], [-87, 3, 1, 'V-101'],
  [-74, 4, 1, 'V-102'], [-66, 8, 4, 'V-103'], [-58, 3, 4, 655, 'Pune Auto Spares'], [-52, 2, 14, 'V-103'], [-44, 5, 1, 'V-102'], [-41, 1, 18, 'V-105'],
  [-36, 7, 1, 'V-103'], [-33, 4, 2, 'V-101'], [-24, 6, 2, 21500, 'Deccan Tyres'], [-20, 2, 12, 'V-102'], [-16, 1, 16, 'V-102'], [-15, 3, 1, 'V-102'],
  [-12, 4, 1, 'V-105'], [-8, 5, 1, 'V-101'], [-6, 1, 40, 335, 'Pune Auto Spares'], [-4, 8, 2, 'V-103'],
].map(([d, item, qty, a, supplier], i) => ({ id: `M-${101 + i}`, item: `I-${100 + item}`, date: day(d), qty, ...(supplier ? { type: 'Stock in', price: a, supplier } : { type: 'Stock out', vehicle: a }) }))

/** Six months of simple history that always ends today, so the demo never looks old. */
export function sampleData() {
  const past = Array.from({ length: 44 }, (_, i) => trip(day(-3 - i * 4), routes[(i + 5 + Math.floor(i / 4)) % 6], i % 5, 'Completed'))
  const now = [
    trip(day(2), routes[3], 4, 'Planned'), trip(day(1), routes[1], 0, 'Planned'),
    trip(day(0), routes[2], 2, 'On trip'), trip(day(-1), routes[0], 1, 'On trip'),
  ]
  now[0].driver = 'D-106'
  past.forEach((t) => { if (t.driver === 'D-105') t.driver = 'D-106' })
  // Customers pay about nine days after a trip. The latest three, and one older trip, are still to be collected.
  past.forEach((t, i) => { t.paid = i < 3 || i === 5 ? '' : day(6 - i * 4) })
  const trips = [...now, ...past].reverse().map((t, i) => ({ id: `T-${101 + i}`, ...t }))

  const stations = ['HP, Chakan', 'Indian Oil, Wagholi', 'Bharat Petroleum, Bhosari']
  const fuel = past.map((t, i) => ({ date: t.date, vehicle: t.vehicle, litres: Math.round((t.km * 1.6) / 4.4), rate: 92.4, station: stations[i % 3] })).reverse().map((f, i) => ({ id: `F-${101 + i}`, ...f }))

  const services = [
    [day(-150), 'V-102', 'Regular service', 'Balaji Motors', 9800, 'Done'], [day(-118), 'V-104', 'New clutch plate', 'Balaji Motors', 21500, 'Done'],
    [day(-90), 'V-101', 'Regular service', 'Tata Service Centre', 11200, 'Done'], [day(-62), 'V-105', 'Brake pads', 'Balaji Motors', 6400, 'Done'],
    [day(-40), 'V-103', 'Two new tyres', 'Deccan Tyres', 38000, 'Done'], [day(-15), 'V-102', 'Oil and filter change', 'Balaji Motors', 7600, 'Done'],
    [day(-1), 'V-104', 'Engine check and repair', 'Tata Service Centre', 18500, 'In progress'], [day(5), 'V-101', 'Regular service', 'Tata Service Centre', 11500, 'Scheduled'],
    [day(9), 'V-106', 'Battery change', 'Balaji Motors', 6200, 'Scheduled'],
  ].map(row(['date', 'vehicle', 'work', 'garage', 'cost', 'status'], 'S'))

  const expenses = past.map((t, i) => (i % 3 === 2 ? [t.date, 'Driver allowance', t.vehicle, 1500, `${t.from} to ${t.to}`] : [t.date, 'Toll', t.vehicle, Math.round((t.km * 3.4) / 50) * 50, `${t.from} to ${t.to}`]))
    .concat([[day(-75), 'Insurance', 'V-105', 28500, 'Yearly premium'], [day(-9), 'Office', '', 4200, 'Phone and internet'], [day(-110), 'Insurance', 'V-101', 31000, 'Yearly premium']])
    .sort((a, b) => a[0].localeCompare(b[0])).map(row(['date', 'category', 'vehicle', 'amount', 'note'], 'E'))

  return { vehicles: vehicles(), drivers: drivers(), documents: documents(), trips, fuel, services, expenses, items: items(), stock: stock() }
}
