import { useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronRight, Focus } from 'lucide-react'

/** Baan als "double bezel": zachte buitenschaal met daarin de witte kern.
 *  De kop draagt de identiteit van de kolom (icoon in de typekleur), de rijen
 *  eronder blijven neutraal zodat de categorietinten daar het werk doen. */
export function Lane({
  title,
  subtitle,
  count,
  icon,
  accent = 'ink',
  actions,
  children,
  tone = 'default',
}: {
  title: string
  subtitle?: string
  count?: ReactNode
  icon?: ReactNode
  accent?: 'ink' | 'rose' | 'plum'
  actions?: ReactNode
  children: ReactNode
  tone?: 'default' | 'live'
}) {
  const band =
    tone === 'live' ? 'bg-rose-wash' : accent === 'rose' ? 'bg-rose-wash/70' : accent === 'plum' ? 'bg-plum-soft/45' : 'bg-ground'
  const tile =
    tone === 'live' || accent === 'rose' ? 'bg-rose-deep text-white' : accent === 'plum' ? 'bg-plum text-blush' : 'bg-ink text-blush'
  return (
    <section
      className={`flex h-full min-h-0 min-w-0 flex-col rounded-[1.375rem] p-1 transition-[background-color,box-shadow] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${
        tone === 'live' ? 'bg-rose-soft shadow-float' : 'bg-ground-deep shadow-lift'
      }`}
    >
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[1.125rem] bg-surface shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
        <header className={`flex min-h-[3.75rem] shrink-0 flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-line px-3.5 py-2.5 ${band}`}>
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            {icon && <span className={`grid size-8 shrink-0 place-items-center rounded-[0.625rem] ${tile}`}>{icon}</span>}
            <div className="min-w-0">
              <h2 className="flex items-baseline gap-2 text-[0.9375rem] font-bold tracking-tight">
                {title}
                {count !== undefined && <span className="text-xs font-semibold whitespace-nowrap text-ink-faint">{count}</span>}
              </h2>
              {subtitle && <p className="truncate text-[0.6875rem] text-ink-faint max-sm:hidden">{subtitle}</p>}
            </div>
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-1">{actions}</div>
        </header>
        <div className="lane-scroll min-h-0 flex-1 overflow-y-auto pb-2">{children}</div>
      </div>
    </section>
  )
}

export function LaneGroupTitle({ children, tone = 'default', right }: { children: ReactNode; tone?: 'default' | 'live'; right?: ReactNode }) {
  return (
    <div className="flex items-center justify-between px-4 pt-4 pb-1.5">
      <h3 className={`text-[0.75rem] font-semibold ${tone === 'live' ? 'text-rose-deep' : 'text-ink-faint'}`}>{children}</h3>
      {right}
    </div>
  )
}

/** Tijdens de vergadering: eigen gekleurd vak voor wat uit dít overleg komt. */
export function MeetingBox({ tone = 'rose', count, empty, children }: { tone?: 'rose' | 'plum'; count: number; empty: string; children: ReactNode }) {
  const shell = tone === 'plum' ? 'bg-plum-soft/50 ring-plum/15' : 'bg-rose-wash ring-rose/20'
  const text = tone === 'plum' ? 'text-plum' : 'text-rose-deep'
  const dot = tone === 'plum' ? 'bg-plum' : 'bg-rose'
  return (
    <motion.section layout transition={{ type: 'spring', bounce: 0, duration: 0.4 }} className={`mx-2 mt-2 rounded-xl ring-1 ${shell}`}>
      <div className="flex items-center gap-2 px-3 pt-2.5 pb-1">
        <span className="relative flex size-2">
          <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${dot}`} />
          <span className={`relative inline-flex size-2 rounded-full ${dot}`} />
        </span>
        <h3 className={`text-[0.8125rem] font-bold ${text}`}>Uit dit overleg</h3>
        <span className={`ml-auto rounded-md bg-surface/80 px-1.5 py-px text-[0.6875rem] font-bold tabular-nums ${text}`}>{count}</span>
      </div>
      {count === 0 ? <p className="px-3 pt-0.5 pb-3 text-[0.7812rem] text-ink-faint">{empty}</p> : <div className="pb-1.5">{children}</div>}
    </motion.section>
  )
}

/** Kop die een baan in twee delen splitst, bijv. "Lopende acties". */
export function LaneSectionTitle({ children, count }: { children: ReactNode; count?: number }) {
  return (
    <div className="mx-2 mt-4 mb-0.5 flex items-center gap-2.5 border-t border-line pt-3 pl-1.5">
      <h3 className="text-[0.8125rem] font-bold text-ink-soft">{children}</h3>
      {count !== undefined && <span className="text-[0.75rem] font-semibold text-ink-faint tabular-nums">{count}</span>}
    </div>
  )
}

/** Mini-schakelaar in een baankop, bijv. Categorie | Deadline. */
export function LaneToggle<T extends string>({ value, options, onChange }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex rounded-lg bg-ground-deep p-0.5 text-[0.6875rem] font-semibold">
      {options.map((o) => (
        <button
          key={o.id}
          onClick={() => onChange(o.id)}
          className={`relative cursor-pointer rounded-md px-2 py-1 transition-colors duration-150 ${value === o.id ? 'text-ink' : 'text-ink-faint hover:text-ink-soft'}`}
        >
          {value === o.id && <motion.span layoutId={`toggle-${options.map((x) => x.id).join('-')}`} className="absolute inset-0 rounded-md bg-surface shadow-lift" transition={{ type: 'spring', bounce: 0, duration: 0.3 }} />}
          <span className="relative">{o.label}</span>
        </button>
      ))}
    </div>
  )
}

export function usePersisted<T extends string>(key: string, initial: T): [T, (v: T) => void] {
  const read = (): T => {
    try { return (localStorage.getItem(key) as T) || initial } catch { return initial }
  }
  const [v, setV] = useState<T>(read)
  return [v, (n: T) => { setV(n); try { localStorage.setItem(key, n) } catch { /* geen opslag */ } }]
}

/* ── Inklapbare groep: rustig dicht, open wat aandacht vraagt ───── */

/** Onthoudt per baan welke groepen de gebruiker open of dicht zette. */
export function useOpenGroups(laneKey: string): [(id: string, fallback: boolean) => boolean, (id: string, open: boolean) => void] {
  const key = `tafel.open.${laneKey}`
  const read = (): Record<string, boolean> => {
    try { return JSON.parse(localStorage.getItem(key) || '{}') } catch { return {} }
  }
  const [state, setState] = useState<Record<string, boolean>>(read)
  const isOpen = (id: string, fallback: boolean) => (id in state ? state[id] : fallback)
  const setOpen = (id: string, open: boolean) => {
    const next = { ...state, [id]: open }
    setState(next)
    try { localStorage.setItem(key, JSON.stringify(next)) } catch { /* geen opslag */ }
  }
  return [isOpen, setOpen]
}

export function CollapsibleGroup({
  title,
  count,
  open,
  onToggle,
  tone = 'default',
  color,
  onFocus,
  focused,
  leading,
  trailing,
  badge,
  children,
}: {
  title: ReactNode
  count?: number
  open: boolean
  onToggle: () => void
  tone?: 'default' | 'live' | 'alert'
  /** Categorietint: kleurt het stipje en de titel. */
  color?: string
  /** Aanwezig = focusknop tonen (alleen dit onderwerp in alle banen). */
  onFocus?: () => void
  focused?: boolean
  /** Bijv. een sleep-handvat vóór de titel */
  leading?: ReactNode
  /** Bijv. een +-knop achter de telling */
  trailing?: ReactNode
  /** Klein signaal naast de titel, bijv. "1 te laat" */
  badge?: ReactNode
  children: ReactNode
}) {
  const toneCls = tone === 'live' ? 'text-rose-deep' : tone === 'alert' ? 'text-danger' : 'text-ink-soft'
  const titleStyle = color && tone === 'default' ? { color } : undefined
  return (
    <div className="mx-1.5 mt-1 first:mt-1.5">
      <div className={`group/grp flex items-center rounded-xl transition-colors duration-150 ${open ? '' : 'hover:bg-ground'}`}>
        {leading}
        <button
          onClick={onToggle}
          aria-expanded={open}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 px-2 py-2 text-left"
        >
          <motion.span animate={{ rotate: open ? 90 : 0 }} transition={{ type: 'spring', bounce: 0, duration: 0.3 }} className={`grid size-4 shrink-0 place-items-center ${color ? '' : open ? toneCls : 'text-ink-faint'}`} style={color ? { color } : undefined}>
            <ChevronRight className="size-3.5" strokeWidth={2.4} />
          </motion.span>
          {color && <span className="size-2 shrink-0 rounded-full" style={{ background: color }} />}
          <span className={`truncate text-[0.8125rem] font-semibold ${color ? '' : open ? toneCls : 'text-ink-soft'}`} style={titleStyle}>{title}</span>
          {badge}
          {count !== undefined && (
            <span className={`ml-auto shrink-0 rounded-md px-1.5 py-px text-[0.6875rem] font-bold tabular-nums ${count === 0 ? 'text-ink-faint/60' : open ? 'bg-ground-deep text-ink-soft' : 'bg-ground text-ink-soft'}`}>{count}</span>
          )}
        </button>
        {onFocus && (
          <button
            onClick={onFocus}
            title={focused ? 'Focus opheffen' : 'Alleen dit onderwerp tonen'}
            className={`mr-0.5 grid size-6 shrink-0 cursor-pointer place-items-center rounded-md transition-[opacity,background-color] duration-150 hover:bg-ground-deep ${focused ? 'opacity-100' : 'opacity-0 group-hover/grp:opacity-100 focus-visible:opacity-100'}`}
            style={focused ? { color } : undefined}
          >
            <Focus className="size-3.5" strokeWidth={2.2} />
          </button>
        )}
        {trailing && <span className="pr-1">{trailing}</span>}
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ height: { type: 'spring', bounce: 0, duration: 0.38 }, opacity: { duration: 0.2 } }}
            className="overflow-hidden"
          >
            <div className="pb-1">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
