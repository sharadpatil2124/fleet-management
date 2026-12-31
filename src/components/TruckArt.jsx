import { useId } from 'react'

const wheel = (x) => <g key={x}><circle cx={x} cy="82" r="9" fill="#4a4a4a" /><circle cx={x} cy="82" r="4" fill="#d9d9d9" /></g>

/** A small grey drawing for a vehicle card. It changes with the vehicle type. */
export function TruckArt({ type, className }) {
  const id = useId()
  const small = ['Pickup', 'Van', 'Car'].includes(type)
  const long = type === 'Trailer'
  const start = long ? 24 : small ? 62 : 44
  return (
    <svg viewBox="0 0 200 104" className={className} aria-hidden>
      <defs>
        <linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fdfdfd" /><stop offset="1" stopColor="#cfcfcf" /></linearGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#8f8f8f" /><stop offset="1" stopColor="#505050" /></linearGradient>
      </defs>
      <ellipse cx="102" cy="94" rx={long ? 88 : 66} ry="5" fill="#000" opacity="0.1" />
      {small ? <path d={`M62 58 h42 v24 h-42 a4 4 0 0 1 -4 -4 v-16 a4 4 0 0 1 4 -4z`} fill={`url(#${id}a)`} stroke="#bdbdbd" /> : <><rect x={start} y="26" width={134 - start} height="50" rx="4" fill={`url(#${id}a)`} stroke="#bdbdbd" />{Array.from({ length: long ? 6 : 4 }, (_, i) => <path key={i} d={`M${start + 15 + i * 16} 32v38`} stroke="#d2d2d2" strokeWidth="1.5" />)}<rect x={start} y="76" width={140 - start} height="5" fill="#6a6a6a" /></>}
      <path d={small ? 'M106 82 V44 a5 5 0 0 1 5 -5 h18 l12 18 h9 a5 5 0 0 1 5 5 v20z' : 'M138 82 V42 a5 5 0 0 1 5 -5 h16 a6 6 0 0 1 5 3 l9 17 a8 8 0 0 1 1 4 v21z'} fill={`url(#${id}b)`} />
      <path d={small ? 'M113 45 h14 l8 12 h-22z' : 'M147 43 h11 l7 14 h-18z'} fill="#eef2f4" />
      {(small ? [76, 138] : long ? [40, 60, 118, 158] : [62, 82, 158]).map(wheel)}
    </svg>
  )
}
