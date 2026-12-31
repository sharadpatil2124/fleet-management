import { useId, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Boxes, CheckCircle2, Eye, EyeOff, HandCoins, Lock, Mail, Route } from 'lucide-react'
import { ThemeButton } from '../components/ThemeButton'
import { Button, focus, inputClass, press } from '../components/ui'
import { cx } from '../lib/format'
import { quick, rise } from '../lib/motion'
import { PASSWORD, roles } from '../lib/roles'
import { toast, useStore } from '../store/store'

const points = [[Route, 'Trip tracking', 'Plan, start, complete'], [Boxes, 'Inventory', 'Parts in, used and low'], [HandCoins, 'Payments & profit', 'Income and cost by vehicle']]
const Logo = ({ className }) => <p className={cx('flex items-center gap-3', className)}><img src="/icon.svg" alt="" className="size-11 rounded-xl ring-1 ring-white/50" /><span><span className="block text-lg leading-tight font-semibold tracking-tight">Fleet Manager</span><span className="block text-xs font-medium tracking-[0.14em] uppercase opacity-85">Trips · Stock · Costs</span></span></p>

export default function Login() {
  const signIn = useStore((s) => s.signIn)
  const navigate = useNavigate()
  const [role, setRole] = useState('admin')
  const [email, setEmail] = useState(roles.admin.email)
  const [password, setPassword] = useState(PASSWORD)
  const [visible, setVisible] = useState(false)
  const [keep, setKeep] = useState(true)
  const [error, setError] = useState('')
  const id = useId()

  const choose = (key) => { setRole(key); setEmail(roles[key].email); setPassword(PASSWORD); setError('') }
  // Typing the email of another role chooses that role, so the button always tells the truth.
  const typeEmail = (text) => { setEmail(text); setError(''); const match = Object.keys(roles).find((k) => roles[k].email === text.trim().toLowerCase()); if (match) setRole(match) }
  const submit = (e) => {
    e.preventDefault()
    if (email.trim().toLowerCase() !== roles[role].email || password !== PASSWORD) return setError('This email and password do not match. Choose a role above to fill them in.')
    navigate('/', { replace: true })
    signIn(role, keep)
  }

  return (
    <main className="min-h-dvh bg-surface lg:grid lg:grid-cols-[1.1fr_1fr]">
      <section className="hidden flex-col justify-between gap-5 bg-brand bg-[radial-gradient(at_100%_0%,var(--color-glow),transparent_45%),linear-gradient(rgb(255_255_255/0.09)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.09)_1px,transparent_1px)] bg-[length:100%_100%,55px_55px,55px_55px] p-8 text-white lg:flex xl:px-14 tall:py-14">
        <Logo />
        <div className="max-w-180">
          <motion.p {...rise(1)} className="inline-flex items-center rounded-full bg-white px-4 py-1.5 text-sm font-medium text-[#a83f00]">Built for fleet owners and transporters</motion.p>
          <motion.h1 {...rise(2)} className="mt-5 text-4xl leading-[1.14] font-semibold tracking-tight xl:text-5xl tall:mt-7 tall:xl:text-6xl"><span className="block">Every trip, every part,</span> every rupee, <span className="block text-[#ffdfc2]">accounted for.</span></motion.h1>
          <motion.p {...rise(3)} className="mt-4 max-w-150 leading-relaxed tall:mt-6 tall:text-lg">Manage trips, vehicles, spare parts, fuel and customer payments for your fleet from a single dashboard.</motion.p>
          <ul className="mt-6 grid grid-cols-3 gap-4 tall:mt-10">{points.map(([Icon, title, text], i) => <motion.li key={title} {...rise(4 + i)} className="rounded-2xl bg-white p-4 text-[#1f1a17] shadow-lift"><Icon className="size-6 text-[#1f1a17]" aria-hidden /><p className="mt-2.5 font-semibold tall:mt-4">{title}</p><p className="mt-0.5 text-sm text-[#6f625a]">{text}</p></motion.li>)}</ul>
        </div>
        <p className="text-sm short:hidden">© 2026 Fleet Manager · Demo preview</p>
      </section>

      <section className="relative flex min-h-dvh flex-col items-center justify-center px-4 py-5 sm:px-8">
        <div className="absolute top-4 right-3 sm:right-5"><ThemeButton /></div>
        <motion.form onSubmit={submit} noValidate {...rise()} className="w-full max-w-140">
          <Logo className="mb-5 lg:hidden" />
          <h2 className="text-2xl font-semibold tracking-tight tall:sm:text-3xl">Sign in to your workspace</h2>
          <p className="mt-1 text-sm text-muted max-sm:short:hidden sm:text-base">Choose a role to explore the demo. The details are filled in for you.</p>

          <fieldset className="mt-4 grid tall:mt-6 grid-cols-3 gap-2 sm:gap-2.5">
            <legend className="sr-only">Role</legend>
            {Object.entries(roles).map(([key, { name, text, icon: Icon }]) => {
              const on = key === role
              return (
                <label key={key} className={cx('relative cursor-pointer rounded-2xl border p-3 short:py-2.5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand tall:sm:p-4', press, on ? 'border-glow bg-tile ring-1 ring-glow' : 'border-line hover:border-glow/60 hover:shadow-card')}>
                  <input type="radio" name="role" checked={on} onChange={() => choose(key)} className="sr-only" />
                  <Icon className={cx('size-6 transition-colors duration-200', on ? 'text-ink' : 'text-muted')} aria-hidden />
                  <span className="mt-2 block text-sm font-semibold sm:text-base">{name}</span><span className="block text-xs text-muted sm:text-[13px]">{text}</span>
                  <AnimatePresence>{on && <motion.span initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.5 }} transition={quick} className="absolute top-3 right-3"><CheckCircle2 className="size-5 text-glow" aria-hidden /></motion.span>}</AnimatePresence>
                </label>
              )
            })}
          </fieldset>

          <label htmlFor={`${id}e`} className="mt-4 mb-1 block text-sm tall:mt-6 font-medium">Email address</label>
          <div className="relative"><Mail className="pointer-events-none absolute top-1/2 left-4 z-10 size-5 -translate-y-1/2 text-muted" aria-hidden /><input id={`${id}e`} type="email" autoComplete="username" value={email} onChange={(e) => typeEmail(e.target.value)} className={cx(inputClass, 'h-11.5! rounded-xl! pl-12! text-base! tall:h-13!')} /></div>
          <div className="mt-3 mb-1 flex items-center justify-between tall:mt-5 text-sm font-medium"><label htmlFor={`${id}p`}>Password</label><button type="button" onClick={() => toast(`The demo password for every role is ${PASSWORD}`)} className={cx('cursor-pointer rounded-md text-deep hover:underline', press, focus)}>Forgot?</button></div>
          <div className="relative"><Lock className="pointer-events-none absolute top-1/2 left-4 z-10 size-5 -translate-y-1/2 text-muted" aria-hidden /><input id={`${id}p`} type={visible ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => { setPassword(e.target.value); setError('') }} className={cx(inputClass, 'h-11.5! rounded-xl! px-12! text-base! tall:h-13!')} /><button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? 'Hide the password' : 'Show the password'} className={cx('absolute inset-y-0 right-1.5 my-auto flex size-10 cursor-pointer items-center justify-center rounded-lg text-muted hover:text-ink', press, focus)}>{visible ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}</button></div>
          <AnimatePresence initial={false}>{error && <motion.p role="alert" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={quick} className="overflow-hidden text-sm text-bad"><span className="block pt-2">{error}</span></motion.p>}</AnimatePresence>

          <label className="mt-3.5 flex w-fit cursor-pointer items-center gap-2.5"><input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} className={cx('size-5 cursor-pointer accent-brand', focus)} />Keep me signed in</label>
          <Button type="submit" look="primary" className="mt-4 h-11.5! w-full rounded-xl! text-base! tall:h-13!">Sign in as {roles[role].name}</Button>
          <div className="mt-4 rounded-xl border border-line bg-canvas px-4 py-3 text-sm text-muted short:hidden max-sm:[@media(max-height:719px)]:hidden tall:mt-6"><p className="font-medium text-ink">Demo credentials</p><p className="mt-0.5">Password for all roles: <code className="rounded-md border border-line bg-surface px-1.5 py-0.5 font-mono text-[13px]">{PASSWORD}</code>. Data is stored only in this browser. Use “Reset demo data” in the account menu anytime.</p></div>
        </motion.form>
      </section>
    </main>
  )
}
