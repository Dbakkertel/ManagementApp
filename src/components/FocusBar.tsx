import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useStore } from '../data/store'
import { tint } from '../lib/category'
import { deadlineLabel } from '../lib/format'

/** Eén onderwerp in beeld: laat zien waarop gefilterd wordt en hoeveel er ligt. */
export default function FocusBar({ categoryId, live, onClear }: { categoryId?: string; live: boolean; onClear: () => void }) {
  const { db, category, categoryColor } = useStore()
  const cat = category(categoryId)
  const color = categoryColor(categoryId)

  const punten = categoryId ? db.agendapunten.filter((p) => p.status === 'open' && p.categoryId === categoryId).length : 0
  const acties = categoryId ? db.acties.filter((a) => a.status !== 'afgerond' && a.categoryId === categoryId) : []
  const laat = acties.filter((a) => a.deadline && deadlineLabel(a.deadline).late).length
  const besluiten = categoryId ? db.besluiten.filter((b) => b.categoryId === categoryId).length : 0

  return (
    <AnimatePresence initial={false}>
      {cat && (
        <motion.div
          key="focus"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ height: { type: 'spring', bounce: 0, duration: 0.4 }, opacity: { duration: 0.18 } }}
          className="no-print overflow-hidden"
        >
          <div className="mx-auto flex max-w-[93.75rem] flex-wrap items-center gap-x-3 gap-y-1 px-6 py-2 max-md:px-4" style={{ background: tint(color, 9) }}>
            <span className="flex items-center gap-2 text-sm font-bold" style={{ color }}>
              <span className="size-2 rounded-full" style={{ background: color }} />
              {cat.name}
            </span>
            <span className="text-[0.8125rem] text-ink-soft">
              {live ? 'Acties en besluiten gefilterd · ' : ''}
              {punten} {punten === 1 ? 'agendapunt' : 'agendapunten'} · {acties.length} {acties.length === 1 ? 'open actie' : 'open acties'}
              {laat > 0 && <span className="font-semibold text-danger"> ({laat} te laat)</span>} · {besluiten} {besluiten === 1 ? 'besluit' : 'besluiten'}
            </span>
            <button
              onClick={onClear}
              className="ml-auto inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-[0.8125rem] font-semibold text-ink-soft transition-colors duration-150 hover:bg-surface hover:text-ink"
            >
              <X className="size-3.5" strokeWidth={2.4} />
              Focus opheffen
              <kbd className="rounded bg-surface/70 px-1 py-px text-[0.625rem] font-bold text-ink-faint max-md:hidden">Esc</kbd>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
