import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { buildSteps, useStore } from '../data/store'
import Header from '../components/Header'
import AgendaLane from '../components/lanes/AgendaLane'
import ActiesLane from '../components/lanes/ActiesLane'
import BesluitenLane from '../components/lanes/BesluitenLane'
import DetailSheet from '../components/DetailSheet'
import Guide from '../components/Guide'
import Presentation from '../components/Presentation'
import MeetingsPanel from '../components/MeetingsPanel'
import { TafelContext, registerDetailOpener, type DetailRef, type TafelAPI } from '../components/tafel-context'
import { EASE, SPRING_SOFT } from '../components/ui'
import FocusBar from '../components/FocusBar'
import { Credits } from '../components/Brand'

type LaneKey = 'agenda' | 'acties' | 'besluiten'

function useWide(): boolean {
  const [wide, setWide] = useState(() => window.matchMedia('(min-width: 1024px)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const on = () => setWide(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return wide
}

export default function Tafel() {
  const { activeMeeting, startMeeting, endMeeting, setStep } = useStore()
  const navigate = useNavigate()
  const live = activeMeeting()
  const wide = useWide()
  const [detail, setDetail] = useState<DetailRef | null>(null)
  const [flashed, setFlashed] = useState<Set<string>>(() => new Set())
  const [presenting, setPresenting] = useState(false)
  const [meetingsOpen, setMeetingsOpen] = useState(false)
  const [tab, setTab] = useState<LaneKey>('agenda')
  const [focusCategoryId, setFocusCategory] = useState<string | undefined>(undefined)
  const [guide, setGuide] = useState<boolean>(() => { try { return !localStorage.getItem('tafel.guide.seen') } catch { return false } })
  const closeGuide = () => { setGuide(false); try { localStorage.setItem('tafel.guide.seen', '1') } catch { /* geen opslag */ } }

  useEffect(() => {
    registerDetailOpener(setDetail)
    return () => registerDetailOpener(null)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (detail) setDetail(null)
      else if (focusCategoryId) setFocusCategory(undefined)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [detail, focusCategoryId])

  const flash = useCallback((id: string) => {
    setFlashed((s) => new Set(s).add(id))
    setTimeout(() => setFlashed((s) => { const n = new Set(s); n.delete(id); return n }), 3000)
  }, [])

  // Waar staan we in de vergadering? Nieuwe acties/besluiten haken hierop aan.
  const cursor = useMemo(() => {
    if (!live) return {}
    const steps = buildSteps(live)
    const st = steps[Math.min(live.stepIndex, steps.length - 1)]
    const section = live.sections.find((s) => s.id === st?.sectionId)
    const item = section?.items.find((i) => i.id === st?.itemId)
    return { agendapuntId: item?.agendapuntId, categoryId: section?.categoryId }
  }, [live])

  const api: TafelAPI = useMemo(
    () => ({
      openDetail: setDetail,
      flash,
      isFlashed: (id) => flashed.has(id),
      activeMeetingId: live?.id,
      currentAgendapuntId: cursor.agendapuntId,
      currentCategoryId: cursor.categoryId,
      focusCategoryId,
      setFocusCategory,
    }),
    [flash, flashed, live?.id, cursor, focusCategoryId],
  )

  const onStart = () => {
    startMeeting()
    setTab('agenda')
  }
  const goToReview = () => {
    if (!live) return
    setStep(live.id, buildSteps(live).length)
    setTab('agenda')
  }
  const doEnd = () => {
    if (!live) return
    const id = live.id
    endMeeting(id)
    setPresenting(false)
    navigate(`/notulen/${id}?net=1`)
  }

  const columns = live ? '1.55fr 1fr 1fr' : '1.15fr 1fr 1fr'

  return (
    <TafelContext.Provider value={api}>
      <div className="flex h-dvh flex-col">
        <Header live={live} onStart={onStart} onPresent={() => setPresenting(true)} onEnd={goToReview} onHelp={() => setGuide(true)} onMeetings={() => setMeetingsOpen(true)} />
        <FocusBar categoryId={focusCategoryId} live={!!live} onClear={() => setFocusCategory(undefined)} />

        {!wide && (
          <div className="mx-auto mt-3 flex w-[calc(100%-2rem)] rounded-xl border border-line bg-surface p-0.5 text-sm font-semibold">
            {(['agenda', 'acties', 'besluiten'] as LaneKey[]).map((k) => (
              <button key={k} onClick={() => setTab(k)} className={`flex-1 cursor-pointer rounded-lg py-1.5 capitalize transition-colors ${tab === k ? 'bg-ink text-blush' : 'text-ink-soft'}`}>
                {k === 'agenda' && live ? 'Vergadering' : k}
              </button>
            ))}
          </div>
        )}

        <motion.main
          layout
          animate={wide ? { gridTemplateColumns: columns } : { gridTemplateColumns: '1fr' }}
          transition={SPRING_SOFT}
          className="mx-auto grid w-full max-w-[93.75rem] min-h-0 flex-1 gap-5 px-6 pt-4 pb-2 max-md:gap-3 max-md:px-4"
        >
          {(wide || tab === 'agenda') && (
            <motion.div key="agenda" className="flex min-h-0 flex-col" initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 0.5, ease: EASE }}>
              <AgendaLane live={live} onEnd={doEnd} />
            </motion.div>
          )}
          {(wide || tab === 'acties') && (
            <motion.div key="acties" className="flex min-h-0 flex-col" initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 0.5, delay: 0.07, ease: EASE }}>
              <ActiesLane />
            </motion.div>
          )}
          {(wide || tab === 'besluiten') && (
            <motion.div key="besluiten" className="flex min-h-0 flex-col" initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 0.5, delay: 0.14, ease: EASE }}>
              <BesluitenLane />
            </motion.div>
          )}
        </motion.main>
        <Credits className="no-print shrink-0 pb-2 text-center" />

        <DetailSheet detail={detail} onClose={() => setDetail(null)} />
        <MeetingsPanel open={meetingsOpen} onClose={() => setMeetingsOpen(false)} />
        <Guide open={guide} onClose={closeGuide} />
        <AnimatePresence>{presenting && live && <Presentation meeting={live} onExit={() => setPresenting(false)} />}</AnimatePresence>
      </div>
    </TafelContext.Provider>
  )
}
