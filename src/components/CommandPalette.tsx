import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { CornerDownLeft, FileText, Gavel, ListTodo, MessagesSquare, Search } from 'lucide-react'
import { useStore } from '../data/store'
import { openDetailExternal } from './tafel-context'
import { STATUS_META, EASE } from './ui'
import { formatShort } from '../lib/format'

let openFn: (() => void) | null = null
export function openCommandPalette() { openFn?.() }

interface Item { id: string; group: 'Agenda' | 'Acties' | 'Besluiten' | 'Notulen'; icon: typeof ListTodo; title: string; meta?: string; run: () => void }

export default function CommandPalette() {
  const { db, category } = useStore()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [cursor, setCursor] = useState(0)
  const listRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    openFn = () => { setQuery(''); setCursor(0); setOpen(true) }
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((v) => { if (!v) { setQuery(''); setCursor(0) } return !v })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); openFn = null }
  }, [])

  const items = useMemo<Item[]>(() => {
    const q = query.trim().toLowerCase()
    const hit = (s: string) => !q || s.toLowerCase().includes(q)
    const detail = (kind: 'agendapunt' | 'actie' | 'besluit', id: string) => () => { setOpen(false); navigate('/'); setTimeout(() => openDetailExternal({ kind, id }), 30) }
    const agenda: Item[] = db.agendapunten.filter((p) => p.status === 'open' && hit(`${p.title} ${p.ingebrachtDoor ?? ''}`)).slice(0, q ? 6 : 3)
      .map((p) => ({ id: p.id, group: 'Agenda', icon: MessagesSquare, title: p.title, meta: category(p.categoryId)?.name, run: detail('agendapunt', p.id) }))
    const acties: Item[] = db.acties.filter((a) => hit(`${a.title} ${a.door ?? ''}`)).slice(0, q ? 6 : 3)
      .map((a) => ({ id: a.id, group: 'Acties', icon: ListTodo, title: a.title, meta: `${a.door ? `${a.door} · ` : ''}${STATUS_META[a.status].label}`, run: detail('actie', a.id) }))
    const besluiten: Item[] = db.besluiten.filter((b) => hit(`besluit ${b.title} ${b.toelichting ?? ''}`)).slice(0, q ? 6 : 2)
      .map((b) => ({ id: b.id, group: 'Besluiten', icon: Gavel, title: b.title, meta: formatShort(b.date), run: detail('besluit', b.id) }))
    const notulen: Item[] = db.meetings.filter((m) => m.status === 'afgerond' && hit(`notule overleg ${formatShort(m.date)}`)).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4)
      .map((m) => ({ id: m.id, group: 'Notulen', icon: FileText, title: `Notule van ${formatShort(m.date)}`, meta: `${m.sections.flatMap((s) => s.items).length} agendapunten`, run: () => { setOpen(false); navigate(`/notulen/${m.id}`) } }))
    return [...agenda, ...acties, ...besluiten, ...notulen]
  }, [db, query, category, navigate])

  useEffect(() => setCursor(0), [query])
  useEffect(() => { listRef.current?.children[cursor]?.scrollIntoView({ block: 'nearest' }) }, [cursor])

  const onInputKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setCursor((c) => Math.min(c + 1, items.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setCursor((c) => Math.max(c - 1, 0)) }
    else if (e.key === 'Enter') items[cursor]?.run()
    else if (e.key === 'Escape') setOpen(false)
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button aria-label="Zoeken sluiten" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }} onClick={() => setOpen(false)} className="fixed inset-0 z-40 cursor-default bg-plum-deep/30" />
          <motion.div initial={{ opacity: 0, scale: 0.97, y: -8 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98, y: -4 }} transition={{ duration: 0.16, ease: EASE }} className="fixed inset-x-0 top-[14vh] z-50 mx-auto w-full max-w-lg px-4" role="dialog" aria-label="Snel zoeken">
            <div className="overflow-hidden rounded-2xl bg-surface shadow-float">
              <div className="flex items-center gap-3 border-b border-line px-4">
                <Search className="size-4 shrink-0 text-ink-faint" strokeWidth={2.2} />
                <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={onInputKey} placeholder="Zoek agendapunt, actie, besluit of notule…" role="combobox" aria-expanded="true" aria-controls="cmdk-lijst" aria-activedescendant={items[cursor] ? `cmdk-optie-${cursor}` : undefined} className="w-full bg-transparent py-3.5 text-[0.9375rem] text-ink placeholder:text-ink-faint focus:outline-none focus-visible:outline-none" />
              </div>
              <ul ref={listRef} id="cmdk-lijst" role="listbox" className="lane-scroll max-h-80 overflow-y-auto p-1.5">
                {items.length === 0 && <li className="px-3 py-8 text-center text-sm text-ink-faint">Niets gevonden voor “{query}”.</li>}
                {items.map((item, i) => {
                  const Icon = item.icon
                  const showGroup = i === 0 || items[i - 1].group !== item.group
                  return (
                    <li key={`${item.group}-${item.id}`}>
                      {showGroup && <p className="px-3 pt-2 pb-1 text-[0.7188rem] font-semibold text-ink-faint">{item.group}</p>}
                      <button id={`cmdk-optie-${i}`} role="option" aria-selected={i === cursor} tabIndex={-1} onClick={item.run} onMouseMove={() => setCursor(i)} className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors duration-75 ${i === cursor ? 'bg-rose-wash' : ''}`}>
                        <Icon className={`size-4 shrink-0 ${i === cursor ? 'text-rose' : 'text-ink-faint'}`} strokeWidth={2.2} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-ink">{item.title}</span>
                          {item.meta && <span className="block truncate text-xs text-ink-faint">{item.meta}</span>}
                        </span>
                        {i === cursor && <CornerDownLeft className="size-3.5 shrink-0 text-ink-faint" />}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
