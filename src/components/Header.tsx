import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { CircleHelp, Clock, Cloud, CloudAlert, CloudUpload, Flag, History, LogOut, MonitorPlay, Play, Search, Square } from 'lucide-react'
import { useStore, buildSteps } from '../data/store'
import type { Meeting } from '../types'
import { EASE, SPRING, btnPrimary, btnGhost } from './ui'
import { elapsed, formatShort, relativeDay } from '../lib/format'
import { openCommandPalette } from './CommandPalette'
import { DateField, Popover } from './fields'
import { supabase } from '../lib/supabase'

const isMac = typeof navigator !== 'undefined' && navigator.platform.toLowerCase().includes('mac')

export default function Header({
  live,
  onStart,
  onPresent,
  onEnd,
  onHelp,
  onMeetings,
}: {
  live?: Meeting
  onStart: () => void
  onPresent: () => void
  onEnd: () => void
  onHelp: () => void
  onMeetings: () => void
}) {
  const { db, setNextMeetingDate } = useStore()
  const pastCount = db.meetings.filter((m) => m.status === 'afgerond').length

  return (
    <header className="no-print sticky top-0 z-20 bg-ground/80 shadow-[0_1px_0_rgba(58,18,41,0.06),0_8px_24px_-16px_rgba(58,18,41,0.12)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1500px] items-center gap-6 px-6 max-md:gap-3 max-md:px-4">
        {/* Merk */}
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <span className="grid size-8 place-items-center rounded-lg bg-rose text-base font-extrabold text-white shadow-lift">V</span>
          <span className="max-md:hidden">
            <span className="block text-sm leading-tight font-bold">MT Velserduin</span>
            <span className="block text-[11px] leading-tight text-ink-faint">Actie- & besluitenlijst</span>
          </span>
        </Link>

        <AnimatePresence mode="wait" initial={false}>
          {live ? (
            <LiveBar key="live" meeting={live} onPresent={onPresent} onEnd={onEnd} />
          ) : (
            <motion.div
              key="idle"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.2, ease: EASE }}
              className="flex min-w-0 flex-1 items-center gap-6"
            >
              {/* Eerdere overleggen (paneel) en het volgende overleg */}
              <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto max-md:hidden">
                <button onClick={onMeetings} className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-line bg-surface px-2.5 py-1 text-xs font-semibold text-ink-soft transition-colors duration-150 hover:border-rose/40 hover:text-rose-deep" title="Eerdere overleggen en notulen">
                  <History className="size-3.5" strokeWidth={2.2} />
                  Overleggen
                  <span className="rounded-md bg-ground px-1.5 py-px text-[11px] font-bold text-ink-faint tabular-nums">{pastCount}</span>
                </button>
                <span className="mx-1 h-px w-6 shrink-0 bg-line-strong" />
                <span className="shrink-0 rounded-lg bg-rose-wash text-rose-deep [&_button]:text-rose-deep [&_button:hover]:bg-rose-soft [&_button]:rounded-lg [&_button]:px-2.5 [&_button]:py-1">
                  <DateField
                    variant="chip"
                    value={db.nextMeetingDate}
                    onChange={setNextMeetingDate}
                    display={db.nextMeetingDate ? `Volgend overleg · ${relativeDay(db.nextMeetingDate).toLowerCase()}` : 'Volgend overleg plannen'}
                    quickPicks={false}
                  />
                </span>
              </div>

              <div className="ml-auto flex shrink-0 items-center gap-2">
                <CloudStatus />
                <button onClick={onHelp} className={`${btnGhost} size-9 px-0`} title="Zo werkt de vergadertafel">
                  <CircleHelp className="size-[18px]" strokeWidth={2} />
                </button>
                <button onClick={openCommandPalette} className={`${btnGhost} gap-2`} title="Zoeken">
                  <Search className="size-4" strokeWidth={2.2} />
                  <kbd className="rounded-md border border-line bg-surface px-1.5 py-0.5 text-[10px] font-bold text-ink-faint max-md:hidden">
                    {isMac ? '⌘K' : 'Ctrl K'}
                  </kbd>
                </button>
                <motion.button layoutId="start-cta" onClick={onStart} className={`${btnPrimary} max-sm:px-3.5`} transition={SPRING}>
                  <Play className="size-4" strokeWidth={2.6} />
                  <span className="max-sm:hidden">Vergadering starten</span>
                  <span className="sm:hidden">Start</span>
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}

function LiveBar({ meeting: m, onPresent, onEnd }: { meeting: Meeting; onPresent: () => void; onEnd: () => void }) {
  const { db, cancelMeeting } = useStore()
  const [stopOpen, setStopOpen] = useState(false)
  const [stopAnchor, setStopAnchor] = useState<HTMLButtonElement | null>(null)
  const captured = db.acties.filter((a) => a.meetingId === m.id).length + db.besluiten.filter((b) => b.meetingId === m.id).length
  const steps = buildSteps(m)
  const idx = Math.min(m.stepIndex, steps.length)
  const done = m.sections.flatMap((s) => s.items).filter((i) => i.status === 'besproken').length
  const total = m.sections.flatMap((s) => s.items).length
  const section = m.sections.find((s) => s.id === steps[idx]?.sectionId)

  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 6 }}
      transition={{ duration: 0.2, ease: EASE }}
      className="flex min-w-0 flex-1 items-center gap-5"
    >
      <span className="flex shrink-0 items-center gap-2 rounded-lg bg-rose-wash px-2.5 py-1 text-xs font-bold text-rose-deep max-md:hidden">
        <span className="relative flex size-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose/60" />
          <span className="relative inline-flex size-2 rounded-full bg-rose" />
        </span>
        Live
      </span>
      <div className="min-w-0 flex-1 max-md:hidden">
        <p className="truncate text-sm font-bold">{idx >= steps.length ? 'Afronden' : section?.title}</p>
        <div className="mt-1 flex gap-0.5">
          {steps.map((st, i) => (
            <span
              key={`${st.sectionId}-${st.itemId ?? 'x'}`}
              className={`h-1 flex-1 rounded-full transition-colors duration-300 ${i < idx ? 'bg-rose' : i === idx ? 'bg-rose/40' : 'bg-line-strong/70'}`}
            />
          ))}
        </div>
      </div>
      <span className="shrink-0 text-xs font-semibold text-ink-faint max-md:hidden">
        {done}/{total} besproken
      </span>
      <Timer startedAt={m.startedAt} />
      <div className="ml-auto flex shrink-0 items-center gap-2">
        <button ref={setStopAnchor} onClick={() => setStopOpen((v) => !v)} className={`${btnGhost} ${stopOpen ? 'bg-ground-deep text-ink' : ''}`} title="Vergadering stoppen zonder notule">
          <Square className="size-3.5" strokeWidth={2.4} />
          <span className="max-md:hidden">Stoppen</span>
        </button>
        <Popover anchor={stopAnchor} open={stopOpen} onClose={() => setStopOpen(false)} align="end" width={300}>
          <div className="p-2.5">
            <p className="text-sm font-bold">Vergadering afbreken?</p>
            <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
              Er komt geen notule en de agenda blijft zoals hij was.
              {captured > 0 ? ` De ${captured} ${captured === 1 ? 'actie of besluit die je al vastlegde blijft' : 'acties en besluiten die je al vastlegde blijven'} gewoon op de lijst staan.` : ' Handig als je per ongeluk op Start klikte.'}
            </p>
            <div className="mt-3 flex justify-end gap-1.5">
              <button onClick={() => setStopOpen(false)} className={btnGhost}>Toch doorgaan</button>
              <button onClick={() => { setStopOpen(false); cancelMeeting(m.id) }} className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-danger px-3.5 py-2 text-sm font-semibold text-white transition-[transform,background-color] duration-150 hover:bg-danger/90 active:scale-[0.97]">
                <Square className="size-3.5" strokeWidth={2.4} />Afbreken
              </button>
            </div>
          </div>
        </Popover>
        <button onClick={onPresent} className={btnGhost} title="Groot op de beamer">
          <MonitorPlay className="size-4" strokeWidth={2.2} />
          <span className="max-md:hidden">Presenteren</span>
        </button>
        <motion.button layoutId="start-cta" onClick={onEnd} className={`${btnPrimary} max-md:px-3`} transition={SPRING}>
          <Flag className="size-4" strokeWidth={2.6} />
          <span className="max-md:hidden">Afronden</span>
        </motion.button>
      </div>
    </motion.div>
  )
}

/** Alleen in cloudmodus: opslagstatus en uitloggen. */
function CloudStatus() {
  const { cloud } = useStore()
  if (!cloud.enabled) return null
  const Icon = cloud.error ? CloudAlert : cloud.saving ? CloudUpload : Cloud
  const title = cloud.error ? `Niet opgeslagen: ${cloud.error}` : cloud.saving ? 'Opslaan…' : 'Alles opgeslagen in de gedeelde database'
  return (
    <span className="flex items-center gap-1">
      <span className={`grid size-9 place-items-center ${cloud.error ? 'text-danger' : 'text-ink-faint'}`} title={title}>
        <Icon className="size-[18px]" strokeWidth={2} />
      </span>
      <button onClick={() => supabase?.auth.signOut()} className={`${btnGhost} size-9 px-0`} title="Uitloggen">
        <LogOut className="size-4" strokeWidth={2} />
      </button>
    </span>
  )
}

function Timer({ startedAt }: { startedAt: string }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-surface px-2.5 py-1 text-sm font-semibold text-ink-soft shadow-lift">
      <Clock className="size-3.5 text-rose" strokeWidth={2.6} />
      {elapsed(startedAt, now)}
    </span>
  )
}
