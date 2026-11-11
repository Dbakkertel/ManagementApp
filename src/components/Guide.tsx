import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Gavel, ListTodo, MessagesSquare, Play, X } from 'lucide-react'
import { EASE, btnPrimary } from './ui'
import { APP } from '../config'

const steps = [
  { icon: MessagesSquare, tone: 'bg-ink text-blush', title: 'Agenda', text: 'Links staat wat er op tafel ligt: een vaste basisagenda met daarin losse agendapunten per categorie. Een punt blijft staan tot het is afgehandeld.' },
  { icon: Play, tone: 'bg-rose text-white', title: 'Vergaderen', text: 'Eén klik op “Vergadering starten”. De agendabaan wordt de vergadering: je loopt punt voor punt, typt mee, en legt per punt vast wat eruit volgt.' },
  { icon: ListTodo, tone: 'bg-rose-soft text-rose-deep', title: 'Acties', text: 'Alles wat gedaan moet worden, met door en deadline. Nieuwe acties rollen tijdens het overleg zichtbaar deze baan in. Klik op de dot om de status te wisselen.' },
  { icon: Gavel, tone: 'bg-plum text-blush', title: 'Besluiten', text: `Wat ${APP.group} heeft vastgesteld, met datum en herkomst. Aan het eind staat de notule klaar, met per agendapunt wat er besproken, besloten en afgesproken is.` },
]

export default function Guide({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button key="scrim" aria-label="Sluiten" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={onClose} className="fixed inset-0 z-40 cursor-default bg-plum-deep/40 backdrop-blur-[3px]" />
          <motion.div key="card" role="dialog" aria-label="Zo werkt de vergadertafel" initial={{ opacity: 0, y: 24, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.98 }} transition={{ type: 'spring', bounce: 0, duration: 0.45 }} className="fixed inset-x-0 top-[8vh] z-50 mx-auto w-[min(45rem,calc(100%-2rem))] rounded-[1.75rem] bg-ground-deep/70 p-1.5 shadow-deep backdrop-blur-xl">
            <div className="rounded-[1.375rem] bg-surface px-8 py-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] max-md:px-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight">Zo werkt de vergadertafel</h2>
                  <p className="mt-1 text-sm text-ink-soft">Eén overzicht, één beweging: van agenda naar vergadering naar acties, besluiten en notule.</p>
                </div>
                <button onClick={onClose} className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-ink-faint hover:bg-ground" title="Sluiten"><X className="size-4" /></button>
              </div>
              <motion.ol initial="initial" animate="animate" variants={{ animate: { transition: { staggerChildren: 0.07, delayChildren: 0.15 } } }} className="mt-6 grid grid-cols-2 gap-3 max-md:grid-cols-1">
                {steps.map((s, i) => (
                  <motion.li key={s.title} variants={{ initial: { opacity: 0, y: 12, filter: 'blur(4px)' }, animate: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.4, ease: EASE } } }} className="flex gap-3.5 rounded-2xl bg-ground p-4">
                    <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${s.tone}`}><s.icon className="size-4" strokeWidth={2} /></span>
                    <div>
                      <p className="text-sm font-bold"><span className="mr-1.5 text-ink-faint">{i + 1}.</span>{s.title}</p>
                      <p className="mt-0.5 text-[0.8125rem] leading-relaxed text-ink-soft">{s.text}</p>
                    </div>
                  </motion.li>
                ))}
              </motion.ol>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-ink-faint">Tip: klik op een rij voor de details, of zoek alles met ⌘K. Deze uitleg vind je terug via het ?-icoon.</p>
                <button onClick={onClose} className={btnPrimary}>Aan de slag<ArrowRight className="size-4" strokeWidth={2.4} /></button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
