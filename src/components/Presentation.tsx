import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Gavel, ListTodo } from 'lucide-react'
import { buildSteps, useStore } from '../data/store'
import type { Meeting } from '../types'
import { EASE } from './ui'
import { onDark } from '../lib/category'
import { elapsed } from '../lib/format'
import { useState } from 'react'

export default function Presentation({ meeting, onExit }: { meeting: Meeting; onExit: () => void }) {
  const { db, agendapunt, setStep, meeting: getMeeting, categoryColor } = useStore()
  const m = getMeeting(meeting.id) ?? meeting
  const steps = buildSteps(m)
  const index = Math.min(m.stepIndex, steps.length)
  const isReview = index >= steps.length
  const step = steps[index]
  const section = m.sections.find((s) => s.id === step?.sectionId)
  const item = section?.items.find((i) => i.id === step?.itemId)
  const punt = agendapunt(item?.agendapuntId)
  const acties = db.acties.filter((a) => a.meetingId === m.id && (item ? a.agendapuntId === item.agendapuntId : a.categoryId === section?.categoryId && !a.agendapuntId))
  const besluiten = db.besluiten.filter((b) => b.meetingId === m.id && (item ? b.agendapuntId === item.agendapuntId : b.categoryId === section?.categoryId && !b.agendapuntId))

  const go = (i: number) => setStep(m.id, Math.max(0, Math.min(i, steps.length - 1)))

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onExit()
      if (e.key === 'ArrowRight') go(index + 1)
      if (e.key === 'ArrowLeft') go(index - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, steps.length])

  return (
    <motion.div
      initial={{ opacity: 0, scale: 1.02 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.01 }}
      transition={{ duration: 0.3, ease: EASE }}
      className="fixed inset-0 z-50 flex flex-col bg-plum-deep text-blush"
    >
      <div className="flex gap-1.5 px-10 pt-8">
        {steps.map((st, i) => (
          <button key={`${st.sectionId}-${st.itemId ?? 'x'}`} onClick={() => go(i)} className={`h-1.5 flex-1 cursor-pointer rounded-full transition-colors duration-300 ${i < index ? 'bg-rose' : i === index ? 'bg-blush' : 'bg-white/15'}`} />
        ))}
      </div>

      <div className="flex min-h-0 flex-1 flex-col justify-center px-[8vw] py-10">
        <AnimatePresence mode="wait">
          <motion.div key={step ? `${step.sectionId}-${step.itemId ?? 'sec'}` : 'review'} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.3, ease: EASE }}>
            {isReview ? (
              <h1 className="text-6xl font-bold tracking-tight max-md:text-4xl">Dat was de agenda.</h1>
            ) : (
              <>
                <p className="text-xl font-semibold text-blush-dim">
                  <span style={{ color: section ? onDark(categoryColor(section.categoryId)) : undefined }}>{item ? section?.title : 'Vast onderdeel'}</span> · {index + 1} van {steps.length}
                </p>
                <h1 className="mt-4 max-w-5xl text-6xl leading-[1.06] font-bold tracking-tight text-balance max-lg:text-5xl max-md:text-3xl">{item ? item.title : section?.title}</h1>
                {punt?.toelichting && <p className="mt-6 max-w-3xl text-2xl text-blush-dim max-md:text-lg">{punt.toelichting}</p>}
                {(besluiten.length > 0 || acties.length > 0) && (
                  <div className="mt-8 grid max-w-4xl gap-3">
                    {besluiten.map((b) => (
                      <motion.div key={b.id} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-4 rounded-2xl bg-white/10 px-6 py-4">
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-plum text-blush"><Gavel className="size-5" strokeWidth={2.4} /></span>
                        <p className="text-xl font-semibold max-md:text-base">{b.title}</p>
                      </motion.div>
                    ))}
                    {acties.map((a) => (
                      <motion.div key={a.id} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-4 rounded-2xl bg-white/10 px-6 py-4">
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-rose text-white"><ListTodo className="size-5" strokeWidth={2.4} /></span>
                        <p className="text-xl font-semibold max-md:text-base">{a.title}{a.door && <span className="text-blush-dim"> · {a.door}</span>}</p>
                      </motion.div>
                    ))}
                  </div>
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-between px-10 pb-8">
        <button onClick={onExit} className="cursor-pointer rounded-xl border border-white/25 px-4 py-2 text-sm font-semibold text-blush transition-colors duration-150 hover:bg-white/10">
          Terug naar notuleren <span className="ml-2 rounded-md bg-white/10 px-1.5 py-0.5 text-[0.625rem] font-bold">ESC</span>
        </button>
        <Timer startedAt={m.startedAt} />
        <div className="flex gap-2">
          <button onClick={() => go(index - 1)} disabled={index === 0} className="grid size-11 cursor-pointer place-items-center rounded-xl border border-white/25 text-blush transition-colors hover:bg-white/10 disabled:opacity-30" title="Vorige"><ArrowLeft className="size-5" /></button>
          <button onClick={() => go(index + 1)} disabled={index >= steps.length - 1} className="grid size-11 cursor-pointer place-items-center rounded-xl bg-rose text-white transition-transform hover:scale-105 active:scale-95 disabled:opacity-30" title="Volgende"><ArrowRight className="size-5" strokeWidth={2.4} /></button>
        </div>
      </div>
    </motion.div>
  )
}

function Timer({ startedAt }: { startedAt: string }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  return <span className="text-lg font-semibold text-blush-dim">{elapsed(startedAt, now)}</span>
}
