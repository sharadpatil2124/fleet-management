// One set of timings for the whole app, so every movement feels the same.
export const smooth = { duration: 0.32, ease: [0.22, 1, 0.36, 1] }
export const quick = { duration: 0.18, ease: [0.22, 1, 0.36, 1] }
export const spring = { type: 'spring', stiffness: 480, damping: 38 }

/** Fade and rise when something appears. `i` staggers items in a list. */
export const rise = (i = 0) => ({ initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { ...smooth, delay: Math.min(i, 10) * 0.03 } })
/** Small panels such as menus and dropdowns. */
export const pop = (y = -6) => ({ initial: { opacity: 0, y, scale: 0.97 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, y, scale: 0.97 }, transition: quick })
