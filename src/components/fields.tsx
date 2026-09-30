import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { CalendarDays, Check, ChevronLeft, ChevronRight, ChevronsUpDown, X } from 'lucide-react'
import { useStore } from '../data/store'
import { EASE } from './ui'
import { capitalize, formatLong, formatShort, todayISO } from '../lib/format'

/* ── Popover: groeit uit zijn veld, via portal buiten de baan-scroll ─ */

type Align = 'start' | 'end'

/** Huidige schaal van de pagina (1 = 16px basis, 1.25 op ultrawide). */
export function rootScale(): number {
  if (typeof window === 'undefined') return 1
  return (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) / 16
}

export function Popover({ anchor, open, onClose, align = 'start', width: designWidth, children }: { anchor: HTMLElement | null; open: boolean; onClose: () => void; align?: Align; width: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const width = Math.round(designWidth * rootScale())
  const [pos, setPos] = useState<{ top: number; left: number; up: boolean } | null>(null)

  useLayoutEffect(() => {
    if (!open || !anchor) return
    const place = () => {
      const r = anchor.getBoundingClientRect()
      const h = ref.current?.offsetHeight ?? 320
      const up = r.bottom + 8 + h > window.innerHeight && r.top - 8 - h > 0
      const left = Math.max(8, Math.min(align === 'start' ? r.left : r.right - width, window.innerWidth - width - 8))
      setPos({ top: up ? r.top - 8 - h : r.bottom + 8, left, up })
    }
    place()
    const id = requestAnimationFrame(place)
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => { cancelAnimationFrame(id); window.removeEventListener('resize', place); window.removeEventListener('scroll', place, true) }
  }, [open, anchor, align, width])

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (ref.current?.contains(t) || anchor?.contains(t)) return
      onClose()
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose() } }
    document.addEventListener('pointerdown', onDown, true)
    document.addEventListener('keydown', onKey, true)
    return () => { document.removeEventListener('pointerdown', onDown, true); document.removeEventListener('keydown', onKey, true) }
  }, [open, anchor, onClose])

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          role="dialog"
          initial={{ opacity: 0, scale: 0.96, y: pos?.up ? 6 : -6, filter: 'blur(4px)' }}
          animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, scale: 0.97, y: pos?.up ? 4 : -4, filter: 'blur(3px)', transition: { duration: 0.12 } }}
          transition={{ duration: 0.2, ease: EASE }}
          style={{ position: 'fixed', top: pos?.top ?? -9999, left: pos?.left ?? -9999, width, transformOrigin: `${align === 'start' ? 'left' : 'right'} ${pos?.up ? 'bottom' : 'top'}`, zIndex: 60 }}
          className="rounded-2xl bg-ground-deep/70 p-1 shadow-float backdrop-blur-xl"
        >
          <div className="rounded-[0.875rem] bg-surface p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">{children}</div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

/* ── Triggers: één taal voor alle velden ───────────────────────── */

type Variant = 'field' | 'quiet' | 'chip'

function triggerCls(variant: Variant, open: boolean, empty: boolean) {
  const base = 'inline-flex cursor-pointer items-center gap-2 text-left transition-[background-color,border-color,box-shadow,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-none'
  if (variant === 'field')
    return `${base} w-full rounded-xl border bg-surface px-3.5 py-2 text-sm ${open ? 'border-rose ring-[3px] ring-rose/15' : 'border-line hover:border-line-strong'} ${empty ? 'text-ink-faint' : 'text-ink'}`
  if (variant === 'quiet')
    return `${base} ml-auto max-w-full justify-end rounded-md px-1.5 py-1 text-sm font-semibold ${open ? 'bg-ground' : 'hover:bg-ground'} ${empty ? 'text-ink-faint' : 'text-ink'}`
  return `${base} rounded-md px-1 py-0.5 text-xs font-semibold ${open ? 'bg-ground' : 'hover:bg-ground'} ${empty ? 'text-ink-faint' : 'text-ink-soft'}`
}

/* ── Datumkiezer ───────────────────────────────────────────────── */

const WEEKDAYS = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo']
const fmtMonthYear = new Intl.DateTimeFormat('nl-NL', { month: 'long', year: 'numeric' })

function ymd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
function addDays(iso: string, n: number): string {
  const d = new Date(iso + 'T00:00:00')
  d.setDate(d.getDate() + n)
  return ymd(d)
}

export function DateField({
  value,
  onChange,
  placeholder = 'Datum kiezen',
  variant = 'field',
  align = 'start',
  format = 'short',
  display,
  clearable = true,
  quickPicks = true,
  icon = true,
}: {
  value?: string
  onChange: (v: string | undefined) => void
  placeholder?: string
  variant?: Variant
  align?: Align
  format?: 'short' | 'long'
  /** Eigen tekst op de trigger (bijv. "Volgend overleg · morgen"). */
  display?: string
  clearable?: boolean
  quickPicks?: boolean
  icon?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null)
  const { db } = useStore()
  const today = todayISO()
  const [view, setView] = useState(() => (value ?? today).slice(0, 7))
  const [dir, setDir] = useState(1)
  useEffect(() => { if (open) setView((value ?? today).slice(0, 7)) }, [open, value, today])

  const label = display ?? (value ? (format === 'long' ? capitalize(formatLong(value)) : formatShort(value)) : placeholder)

  const weeks = useMemo(() => {
    const [y, m] = view.split('-').map(Number)
    const first = new Date(y, m - 1, 1)
    const offset = (first.getDay() + 6) % 7
    const start = new Date(y, m - 1, 1 - offset)
    const out: { iso: string; day: number; inMonth: boolean }[][] = []
    for (let w = 0; w < 6; w++) {
      const row = []
      for (let i = 0; i < 7; i++) {
        const d = new Date(start)
        d.setDate(start.getDate() + w * 7 + i)
        row.push({ iso: ymd(d), day: d.getDate(), inMonth: d.getMonth() === m - 1 })
      }
      out.push(row)
      if (out.length >= 5 && out[out.length - 1][6].inMonth === false && out[out.length - 1][0].inMonth === false) break
    }
    return out
  }, [view])

  const shift = (n: number) => {
    const [y, m] = view.split('-').map(Number)
    const d = new Date(y, m - 1 + n, 1)
    setDir(n)
    setView(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`)
  }
  const pick = (iso: string | undefined) => { onChange(iso); setOpen(false) }

  const picks: { label: string; iso?: string }[] = [
    { label: 'Vandaag', iso: today },
    { label: '+1 week', iso: addDays(today, 7) },
    { label: '+2 weken', iso: addDays(today, 14) },
    ...(db.nextMeetingDate && db.nextMeetingDate > today ? [{ label: 'Volgend overleg', iso: db.nextMeetingDate }] : []),
  ]

  return (
    <>
      <button ref={setAnchor} type="button" onClick={() => setOpen((v) => !v)} className={triggerCls(variant, open, !value && !display)} aria-haspopup="dialog" aria-expanded={open}>
        {icon && <CalendarDays className={`size-3.5 shrink-0 ${value || display ? 'text-rose' : 'text-ink-faint'}`} strokeWidth={2} />}
        <span className="truncate">{label}</span>
      </button>
      <Popover anchor={anchor} open={open} onClose={() => setOpen(false)} align={align} width={276}>
        <div className="flex items-center justify-between px-1 pt-1 pb-2">
          <button onClick={() => shift(-1)} className="grid size-7 cursor-pointer place-items-center rounded-md text-ink-soft transition-colors hover:bg-ground active:scale-90" title="Vorige maand"><ChevronLeft className="size-4" strokeWidth={2} /></button>
          <AnimatePresence mode="popLayout" initial={false} custom={dir}>
            <motion.span key={view} initial={{ opacity: 0, x: 10 * dir }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 * dir }} transition={{ duration: 0.18, ease: EASE }} className="text-sm font-bold tracking-tight">
              {capitalize(fmtMonthYear.format(new Date(view + '-01T00:00:00')))}
            </motion.span>
          </AnimatePresence>
          <button onClick={() => shift(1)} className="grid size-7 cursor-pointer place-items-center rounded-md text-ink-soft transition-colors hover:bg-ground active:scale-90" title="Volgende maand"><ChevronRight className="size-4" strokeWidth={2} /></button>
        </div>
        <div className="grid grid-cols-7 px-1 text-center text-[0.625rem] font-bold tracking-[0.08em] text-ink-faint uppercase">
          {WEEKDAYS.map((w) => <span key={w} className="py-1">{w}</span>)}
        </div>
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.div key={view} initial={{ opacity: 0, x: 14 * dir }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -14 * dir }} transition={{ duration: 0.2, ease: EASE }} className="grid grid-cols-7 gap-y-0.5 px-1">
            {weeks.flat().map((c) => {
              const sel = c.iso === value
              const isToday = c.iso === today
              return (
                <button
                  key={c.iso}
                  onClick={() => pick(c.iso)}
                  className={`relative mx-auto grid size-8 cursor-pointer place-items-center rounded-lg text-[0.8125rem] transition-[background-color,color,transform] duration-100 active:scale-90 ${
                    sel ? 'font-bold text-white' : c.inMonth ? 'text-ink hover:bg-rose-wash' : 'text-ink-faint/60 hover:bg-ground'
                  } ${isToday && !sel ? 'font-bold text-rose-deep' : ''}`}
                >
                  {sel && <motion.span layoutId="date-sel" className="absolute inset-0 rounded-lg bg-rose-deep shadow-lift" transition={{ type: 'spring', bounce: 0, duration: 0.3 }} />}
                  <span className="relative">{c.day}</span>
                  {isToday && !sel && <span className="absolute bottom-1 size-1 rounded-full bg-rose" />}
                </button>
              )
            })}
          </motion.div>
        </AnimatePresence>
        {(quickPicks || (clearable && value)) && (
          <div className="mt-2 flex flex-wrap gap-1 border-t border-line/70 px-1 pt-2">
            {quickPicks && picks.map((p) => (
              <button key={p.label} onClick={() => pick(p.iso)} className={`cursor-pointer rounded-md px-2 py-1 text-[0.6875rem] font-semibold transition-colors ${p.iso === value ? 'bg-rose-soft text-rose-deep' : 'bg-ground text-ink-soft hover:bg-rose-wash hover:text-rose-deep'}`}>{p.label}</button>
            ))}
            {clearable && value && (
              <button onClick={() => pick(undefined)} className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[0.6875rem] font-semibold text-ink-faint transition-colors hover:bg-ground hover:text-danger"><X className="size-3" strokeWidth={2.4} />Wissen</button>
            )}
          </div>
        )}
      </Popover>
    </>
  )
}

/* ── Keuzelijst ────────────────────────────────────────────────── */

export function SelectField<T extends string>({
  value,
  options,
  onChange,
  variant = 'field',
  align = 'start',
  placeholder = 'Kies…',
}: {
  value: T | undefined
  options: { id: T; label: string }[]
  onChange: (v: T) => void
  variant?: Variant
  align?: Align
  placeholder?: string
}) {
  const [open, setOpen] = useState(false)
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null)
  const [cursor, setCursor] = useState(0)
  const current = options.find((o) => o.id === value)
  useEffect(() => { if (open) setCursor(Math.max(0, options.findIndex((o) => o.id === value))) }, [open, options, value])

  const onKey = (e: React.KeyboardEvent) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setOpen(true); return }
    if (!open) return
    if (e.key === 'ArrowDown') { e.preventDefault(); setCursor((c) => Math.min(c + 1, options.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setCursor((c) => Math.max(c - 1, 0)) }
    else if (e.key === 'Enter') { e.preventDefault(); const o = options[cursor]; if (o) { onChange(o.id); setOpen(false) } }
  }

  return (
    <>
      <button ref={setAnchor} type="button" onClick={() => setOpen((v) => !v)} onKeyDown={onKey} className={triggerCls(variant, open, !current)} aria-haspopup="listbox" aria-expanded={open}>
        <span className="truncate">{current?.label ?? placeholder}</span>
        <ChevronsUpDown className={`size-3.5 shrink-0 text-ink-faint ${variant === 'field' ? 'ml-auto' : ''}`} strokeWidth={2} />
      </button>
      <Popover anchor={anchor} open={open} onClose={() => setOpen(false)} align={align} width={Math.max(220, Math.min(480, (anchor?.offsetWidth ?? 220) / rootScale()))}>
        <ul role="listbox" className="max-h-72 overflow-y-auto">
          {options.map((o, i) => {
            const sel = o.id === value
            return (
              <li key={o.id} role="option" aria-selected={sel}>
                <button
                  onClick={() => { onChange(o.id); setOpen(false) }}
                  onMouseMove={() => setCursor(i)}
                  className={`flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors duration-75 ${i === cursor ? 'bg-rose-wash' : ''} ${sel ? 'font-semibold text-ink' : 'text-ink-soft'}`}
                >
                  <span className="min-w-0 flex-1 truncate">{o.label}</span>
                  {sel && <Check className="size-3.5 shrink-0 text-rose" strokeWidth={2.6} />}
                </button>
              </li>
            )
          })}
        </ul>
      </Popover>
    </>
  )
}
