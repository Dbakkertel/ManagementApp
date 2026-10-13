import { useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, type PanInfo, type Variants } from 'framer-motion'
import { ChevronRight, Gavel, History, ListTodo, X } from 'lucide-react'
import { useStore } from '../data/store'
import type { Meeting } from '../types'
import { ConfirmDelete } from './ui'
import { capitalize, formatMonth, formatShort, formatTime } from '../lib/format'

const SHEET_SPRING = { type: 'spring', bounce: 0, duration: 0.42 } as const
const stagger = { animate: { transition: { staggerChildren: 0.03, delayChildren: 0.08 } } }
const rise: Variants = { initial: { opacity: 0, y: 8, filter: 'blur(3px)' }, animate: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.28, ease: [0.23, 1, 0.32, 1] } } }

function minutes(m: Meeting): number | null {
  if (!m.endedAt) return null
  return Math.max(1, Math.round((new Date(m.endedAt).getTime() - new Date(m.startedAt).getTime()) / 60000))
}

/** Alle afgeronde overleggen op datum, nieuwste boven. Klik opent de notule. */
export default function MeetingsPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { db, deleteMeeting } = useStore()
  const navigate = useNavigate()
  const past = useMemo(
    () => db.meetings.filter((m) => m.status === 'afgerond').sort((a, b) => (b.date + b.startedAt).localeCompare(a.date + a.startedAt)),
    [db.meetings],
  )

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose() } }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [open, onClose])

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.velocity.x > 400 || info.offset.x > 160) onClose()
  }

  // Per maand gegroepeerd, zodat een jaar aan overleggen scanbaar blijft
  const groups = useMemo(() => {
    const map = new Map<string, Meeting[]>()
    for (const m of past) { const k = m.date.slice(0, 7); map.set(k, [...(map.get(k) ?? []), m]) }
    return [...map.entries()].map(([k, items]) => ({ key: k, title: capitalize(formatMonth(items[0].date)), items }))
  }, [past])

  const countFor = (m: Meeting) => {
    const items = m.sections.flatMap((s) => s.items)
    return {
      besproken: items.filter((i) => i.status === 'besproken').length,
      totaal: items.length,
      acties: db.acties.filter((a) => a.meetingId === m.id).length,
      besluiten: db.besluiten.filter((b) => b.meetingId === m.id).length,
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button key="scrim" aria-label="Sluiten" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }} onClick={onClose} className="fixed inset-0 z-30 cursor-default bg-plum-deep/30 backdrop-blur-[2px]" />
          <motion.aside
            key="sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Eerdere overleggen"
            initial={{ x: '104%' }}
            animate={{ x: 0 }}
            exit={{ x: '104%' }}
            transition={SHEET_SPRING}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={{ left: 0, right: 0.9 }}
            dragMomentum={false}
            onDragEnd={onDragEnd}
            className="fixed inset-y-3 right-3 z-40 flex w-[min(28.75rem,calc(100%-1.5rem))] flex-col rounded-[1.5rem] bg-ground-deep/70 p-1.5 shadow-deep backdrop-blur-xl max-md:inset-y-0 max-md:right-0 max-md:w-full max-md:rounded-none max-md:p-0"
          >
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[1.125rem] bg-surface shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] max-md:rounded-none">
              <div className="shrink-0 border-b border-line bg-ground px-6 pt-5 pb-4">
                <div className="flex items-center gap-2">
                  <span className="grid size-8 place-items-center rounded-[0.625rem] bg-ink text-blush"><History className="size-4" strokeWidth={2.2} /></span>
                  <div className="min-w-0">
                    <h2 className="text-[1.0625rem] leading-tight font-bold tracking-tight">Eerdere overleggen</h2>
                    <p className="text-[0.75rem] text-ink-faint">{past.length} {past.length === 1 ? 'notule' : 'notulen'} · klik om terug te lezen</p>
                  </div>
                  <button onClick={onClose} className="ml-auto grid size-8 cursor-pointer place-items-center rounded-lg text-ink-faint transition-[background-color,transform] duration-150 hover:bg-surface active:scale-90" title="Sluiten (Esc of naar rechts slepen)">
                    <X className="size-4" strokeWidth={2} />
                  </button>
                </div>
              </div>

              <motion.div variants={stagger} initial="initial" animate="animate" className="lane-scroll min-h-0 flex-1 overflow-y-auto px-3 pb-6">
                {past.length === 0 && (
                  <div className="px-6 py-14 text-center">
                    <History className="mx-auto size-6 text-ink-faint" strokeWidth={1.75} />
                    <p className="mt-2 text-sm font-semibold text-ink-soft">Nog geen afgeronde overleggen</p>
                    <p className="text-xs text-ink-faint">Na "Afronden" verschijnt hier de notule.</p>
                  </div>
                )}
                {groups.map((g) => (
                  <div key={g.key}>
                    <p className="px-3 pt-5 pb-1.5 text-[0.75rem] font-semibold text-ink-faint">{g.title}</p>
                    <ul>
                      {g.items.map((m) => {
                        const c = countFor(m)
                        const dur = minutes(m)
                        return (
                          <motion.li key={m.id} variants={rise} className="group relative">
                            <button
                              onClick={() => { onClose(); navigate(`/notulen/${m.id}`) }}
                              className="flex w-full cursor-pointer items-center gap-3.5 rounded-xl px-3 py-2.5 text-left transition-colors duration-100 hover:bg-rose-wash active:bg-rose-soft/60"
                            >
                              <span className="grid w-11 shrink-0 place-items-center rounded-lg bg-ground py-1.5 leading-none">
                                <span className="text-[1.0625rem] font-bold tabular-nums">{new Date(m.date + 'T00:00:00').getDate()}</span>
                                <span className="mt-0.5 text-[0.625rem] font-semibold text-ink-faint">{formatShort(m.date).split(' ')[1]}</span>
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-[0.875rem] font-semibold text-ink">{m.title}</span>
                                {(m.endedAt || c.totaal > 0) ? (
                                  <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[0.75rem] text-ink-faint">
                                    {m.endedAt && <span>{formatTime(m.startedAt)}–{formatTime(m.endedAt)}{dur ? ` · ${dur} min` : ''}</span>}
                                    {c.totaal > 0 && <span>{m.endedAt ? '· ' : ''}{c.besproken}/{c.totaal} besproken</span>}
                                  </span>
                                ) : (
                                  <span className="mt-0.5 block text-[0.75rem] text-ink-faint">Verslag uit de oude lijst</span>
                                )}
                                <span className="mt-1 flex items-center gap-3 text-[0.75rem] font-semibold">
                                  <span className="inline-flex items-center gap-1 text-rose-deep"><ListTodo className="size-3" strokeWidth={2.4} />{c.acties}</span>
                                  <span className="inline-flex items-center gap-1 text-plum"><Gavel className="size-3" strokeWidth={2.4} />{c.besluiten}</span>
                                </span>
                              </span>
                              <ChevronRight className="size-4 shrink-0 text-ink-faint/60 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-rose-deep" strokeWidth={2} />
                            </button>
                            <span className="absolute top-2 right-9 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                              <ConfirmDelete compact onConfirm={() => deleteMeeting(m.id)} label="Overleg verwijderen" />
                            </span>
                          </motion.li>
                        )
                      })}
                    </ul>
                  </div>
                ))}
              </motion.div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
