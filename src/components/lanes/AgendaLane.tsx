import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, Reorder, motion, useDragControls } from 'framer-motion'
import { ArrowLeft, ArrowRight, CalendarClock, Check, ChevronDown, ClipboardList, Flag, Gavel, GripVertical, History, ListPlus, ListTodo, Pin, Plus, Radio, Sparkles } from 'lucide-react'
import { buildSteps, useStore } from '../../data/store'
import type { Meeting, MeetingItem, MeetingSection } from '../../types'
import { useTafel } from '../tafel-context'
import { EASE, SPRING, StatusDot, btnDark, btnGhost, btnPrimary, iconBtn } from '../ui'
import { CollapsibleGroup, Lane, LaneGroupTitle, useOpenGroups } from './Lane'
import { CategoryChip } from '../CategoryChip'
import { QuickForm } from './QuickForm'
import { deadlineLabel, formatShort } from '../../lib/format'
import { tint } from '../../lib/category'
import { APP } from '../../config'

export default function AgendaLane({ live, onEnd }: { live?: Meeting; onEnd: () => void }) {
  return live ? <LiveAgenda meeting={live} onEnd={onEnd} /> : <StandingAgenda />
}

/* ── Doorlopende agenda (buiten vergadering) ───────────────────── */

function StandingAgenda() {
  const { db, addAgendapunt, reorderCategories, categoryColor } = useStore()
  const { openDetail, focusCategoryId, setFocusCategory } = useTafel()
  const [addingIn, setAddingIn] = useState<string | null>(null)
  // Plusje in de baankop: nieuw punt met categoriekeuze (het plusje bij een categorie kiest die categorie al)
  const [addingTop, setAddingTop] = useState(false)
  const [isOpen, setOpen] = useOpenGroups('agenda')
  const open = db.agendapunten.filter((p) => p.status === 'open')
  const allCats = db.categories.filter((c) => !c.fixed)
  const cats = focusCategoryId ? allCats.filter((c) => c.id === focusCategoryId) : allCats

  return (
    <Lane
      title="Agenda"
      icon={<ClipboardList className="size-4" strokeWidth={2.2} />}
      accent="ink"
      subtitle="Wat op tafel ligt · klik een categorie open, sleep om te ordenen"
      count={focusCategoryId ? `${open.filter((p) => p.categoryId === focusCategoryId).length} in beeld` : `${open.length} ${open.length === 1 ? 'punt' : 'punten'}`}
      actions={
        <button onClick={() => { setAddingIn(null); setAddingTop((v) => !v) }} className={`${iconBtn} size-8 ${addingTop ? 'bg-ground-deep text-ink' : ''}`} title="Agendapunt toevoegen">
          <Plus className="size-4" strokeWidth={2.25} />
        </button>
      }
    >
      <AnimatePresence initial={false}>
        {addingTop && (
          <QuickForm
            key="top"
            label="Nieuw agendapunt"
            placeholder="Agendapunt"
            extraPlaceholder="Ingebracht door (optioneel)"
            withNote
            notePlaceholder="Toelichting (optioneel) — waar gaat het over, wat moet eruit komen?"
            withCategory
            defaultCategoryId={focusCategoryId ?? cats[0]?.id}
            onCancel={() => setAddingTop(false)}
            onSubmit={(v) => {
              const categoryId = v.categoryId ?? cats[0]?.id ?? 'c-overig'
              addAgendapunt({ title: v.title, categoryId, ingebrachtDoor: v.extra || undefined, toelichting: v.note || undefined })
              setOpen(categoryId, true)
              setAddingTop(false)
            }}
          />
        )}
      </AnimatePresence>
      {!focusCategoryId && <FixedRow name="Opening & mededelingen" />}
      <Reorder.Group axis="y" values={allCats.map((c) => c.id)} onReorder={reorderCategories} className="relative">
        {cats.map((c) => (
          <CategoryBlock
            key={c.id}
            id={c.id}
            name={c.name}
            color={categoryColor(c.id)}
            items={open.filter((p) => p.categoryId === c.id)}
            adding={addingIn === c.id}
            open={focusCategoryId === c.id || isOpen(c.id, false) || addingIn === c.id}
            focused={focusCategoryId === c.id}
            onFocus={() => setFocusCategory(focusCategoryId === c.id ? undefined : c.id)}
            onToggleOpen={() => setOpen(c.id, !isOpen(c.id, false))}
            onToggleAdd={() => { if (addingIn !== c.id) setOpen(c.id, true); setAddingIn(addingIn === c.id ? null : c.id) }}
            onAdd={(title, door, note) => { addAgendapunt({ title, categoryId: c.id, ingebrachtDoor: door || undefined, toelichting: note || undefined }); setAddingIn(null) }}
            onOpen={(id) => openDetail({ kind: 'agendapunt', id })}
          />
        ))}
      </Reorder.Group>
      {!focusCategoryId && <FixedRow name="Rondvraag & sluiting" last />}
    </Lane>
  )
}

/** Eén categorie in de doorlopende agenda: versleepbaar aan het handvat. */
function CategoryBlock({ id, name, color, items, adding, open, focused, onFocus, onToggleOpen, onToggleAdd, onAdd, onOpen }: {
  id: string
  name: string
  color: string
  items: { id: string; title: string; ingebrachtDoor?: string; createdAt: string }[]
  adding: boolean
  open: boolean
  focused: boolean
  onFocus: () => void
  onToggleOpen: () => void
  onToggleAdd: () => void
  onAdd: (title: string, door: string, note: string) => void
  onOpen: (id: string) => void
}) {
  const controls = useDragControls()
  return (
    <Reorder.Item
      value={id}
      dragListener={false}
      dragControls={controls}
      className="relative rounded-xl bg-surface"
      whileDrag={{ scale: 1.02, boxShadow: 'var(--shadow-float)', zIndex: 2 }}
      transition={{ type: 'spring', bounce: 0, duration: 0.35 }}
    >
      <CollapsibleGroup
        title={name}
        count={items.length}
        open={open}
        onToggle={onToggleOpen}
        color={color}
        focused={focused}
        onFocus={onFocus}
        leading={
          <button
            onPointerDown={(e) => controls.start(e)}
            title="Sleep om de volgorde te wijzigen"
            className="ml-1 grid size-6 shrink-0 cursor-grab touch-none place-items-center rounded-md text-ink-faint opacity-40 transition-opacity group-hover/grp:opacity-100 focus-visible:opacity-100 active:cursor-grabbing"
          >
            <GripVertical className="size-3.5" strokeWidth={2} />
          </button>
        }
        trailing={
          <button onClick={onToggleAdd} className={`${iconBtn} size-6 opacity-50 hover:opacity-100`} title={`Punt toevoegen bij ${name}`}>
            <Plus className="size-3.5" strokeWidth={2.25} />
          </button>
        }
      >
        <AnimatePresence initial={false}>
          {adding && (
            <QuickForm key="form" label={`Nieuw agendapunt · ${name}`} placeholder="Agendapunt" extraPlaceholder="Ingebracht door (optioneel)" withNote notePlaceholder="Toelichting (optioneel) — waar gaat het over, wat moet eruit komen?" onCancel={onToggleAdd}
              onSubmit={(v) => onAdd(v.title, v.extra, v.note)} />
          )}
        </AnimatePresence>
        {items.length === 0 ? (
          <p className="px-4 pb-1 text-[0.8125rem] text-ink-faint">Geen punten</p>
        ) : (
          <ul>
            <AnimatePresence initial={false}>
              {items.map((p) => (
                <motion.li key={p.id} layout initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.2, ease: EASE }}>
                  <button onClick={() => onOpen(p.id)} className="group flex w-full cursor-pointer items-start gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors duration-100 hover:bg-rose-wash active:bg-rose-soft/60">
                    <span className="mt-[0.4375rem] size-1.5 shrink-0 rounded-full" style={{ background: color }} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[0.875rem] leading-snug font-semibold text-ink group-hover:text-rose-deep">{p.title}</span>
                      <span className="mt-0.5 block text-xs text-ink-faint">{p.ingebrachtDoor ? `${p.ingebrachtDoor} · ` : ''}sinds {formatShort(p.createdAt)}</span>
                    </span>
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </CollapsibleGroup>
    </Reorder.Item>
  )
}

function FixedRow({ name, last }: { name: string; last?: boolean }) {
  return (
    <div className={`mx-1.5 flex items-center gap-2 rounded-xl bg-ground px-2.5 py-2 text-[0.8125rem] font-semibold text-ink-soft ${last ? 'mt-4 mb-1' : 'mt-1'}`}>
      <Pin className="size-3.5 text-ink-faint" strokeWidth={2} />
      {name}
      <span className="ml-auto text-[0.6875rem] font-medium text-ink-faint">vast</span>
    </div>
  )
}

/* ── Live: de agenda wordt de vergadering ──────────────────────── */

type PathRow =
  | { kind: 'cat'; key: string; name: string; color: string }
  | { kind: 'step'; key: string; stepIndex: number; label: string; done: boolean; fixed: boolean; blijft: boolean; sectionId: string; itemId?: string; color: string }

function LiveAgenda({ meeting: m, onEnd }: { meeting: Meeting; onEnd: () => void }) {
  const { setStep, addItemToSection, categoryColor } = useStore()
  const steps = useMemo(() => buildSteps(m), [m])
  const idx = Math.min(m.stepIndex, steps.length)
  const isReview = idx >= steps.length
  const [addingTo, setAddingTo] = useState<string | null>(null)
  const listRef = useRef<HTMLOListElement>(null)

  const go = (next: number) => setStep(m.id, Math.max(0, Math.min(next, steps.length)))

  // Het actieve blok komt bovenaan de baan te staan als je springt.
  // Layout-posities (offsetTop) i.p.v. getBoundingClientRect: die laatste
  // zit midden in de layout-veer van framer en zou te ver scrollen.
  useEffect(() => {
    const t = setTimeout(() => {
      const el = listRef.current?.querySelector<HTMLElement>('[data-active="true"]')
      if (!el) return
      let sc: HTMLElement | null = el.parentElement
      while (sc && !/auto|scroll/.test(getComputedStyle(sc).overflowY)) sc = sc.parentElement
      if (!sc) return
      const docY = (n: HTMLElement | null) => { let y = 0; while (n) { y += n.offsetTop; n = n.offsetParent as HTMLElement | null } return y }
      sc.scrollTo({ top: Math.max(0, docY(el) - docY(sc) - 12), behavior: 'smooth' })
    }, 120)
    return () => clearTimeout(t)
  }, [idx])

  const allItems = m.sections.flatMap((s) => s.items)
  const done = allItems.filter((i) => i.status === 'besproken').length

  // Het pad door dit overleg: alleen categorieën die vandaag iets te bespreken hebben
  const rows = useMemo(() => {
    const out: PathRow[] = []
    let lastCat: string | undefined
    steps.forEach((st, si) => {
      const sec = m.sections.find((x) => x.id === st.sectionId)
      if (!sec) return
      const it = st.itemId ? sec.items.find((x) => x.id === st.itemId) : undefined
      const color = categoryColor(sec.categoryId)
      if (it) {
        if (sec.categoryId !== lastCat) {
          out.push({ kind: 'cat', key: sec.id, name: sec.title, color })
          lastCat = sec.categoryId
        }
      } else {
        lastCat = undefined
      }
      out.push({
        kind: 'step',
        key: `${st.sectionId}-${st.itemId ?? 'sec'}`,
        stepIndex: si,
        label: it ? it.title : sec.title,
        done: it ? it.status === 'besproken' : !!sec.notes.trim(),
        fixed: !it,
        blijft: !!it && it.status === 'besproken' && it.outcome === 'blijft_staan',
        sectionId: sec.id,
        itemId: it?.id,
        color: it ? color : '#c8114a',
      })
    })
    return out
  }, [steps, m.sections, categoryColor])

  const currentSection = m.sections.find((s) => s.id === steps[idx]?.sectionId)

  return (
    <Lane
      title="Vergadering"
      icon={<Radio className="size-4" strokeWidth={2.2} />}
      accent="rose"
      subtitle={isReview ? 'Afronden' : `Stap ${idx + 1} van ${steps.length} · ${currentSection?.title ?? ''}`}
      tone="live"
      count={<span className="rounded-md bg-rose-soft px-1.5 py-px text-[0.6875rem] font-bold text-rose-deep">{done}/{allItems.length} punten</span>}
    >
      <div className="px-3 pt-3 pb-4">
        <div className="mb-2.5 flex items-baseline justify-between gap-2 px-1">
          <p className="text-[0.75rem] font-semibold text-ink-faint">Het pad door dit overleg</p>
          <p className="text-[0.6875rem] font-semibold text-ink-faint">{done} van {allItems.length} besproken</p>
        </div>

        <ol ref={listRef} className="space-y-1.5">
          {rows.map((r) => {
            if (r.kind === 'cat') {
              return (
                <li key={`c-${r.key}`} className="flex items-center gap-2 px-1.5 pt-3 pb-0.5 first:pt-0">
                  <span className="size-2 shrink-0 rounded-full" style={{ background: r.color }} />
                  <span className="truncate text-[0.75rem] font-semibold" style={{ color: r.color }}>{r.name}</span>
                </li>
              )
            }
            const active = !isReview && r.stepIndex === idx
            const section = m.sections.find((x) => x.id === r.sectionId)!
            const item = r.itemId ? section.items.find((x) => x.id === r.itemId) : undefined
            return (
              <PathBlock key={`s-${r.key}`} active={active} done={r.done} color={r.color} onSelect={() => go(r.stepIndex)}
                collapsed={
                  <>
                    <Marker done={r.done} />
                    <span className={`min-w-0 flex-1 truncate text-[0.8125rem] font-semibold ${r.done ? 'text-ink-faint' : 'text-ink'}`}>
                      {r.fixed && <Pin className="mr-1.5 inline size-3 align-[-1px] text-ink-faint" strokeWidth={2} />}
                      {r.label}
                    </span>
                    {r.blijft && <span className="shrink-0 text-[0.6875rem] font-semibold text-ink-faint">blijft</span>}
                  </>
                }
              >
                <StepCard key={r.key} meeting={m} section={section} item={item} stepNo={r.stepIndex + 1} stepTotal={steps.length}
                  onPrev={r.stepIndex > 0 ? () => go(r.stepIndex - 1) : undefined} onNext={() => go(r.stepIndex + 1)} isLast={r.stepIndex === steps.length - 1} />
              </PathBlock>
            )
          })}

          <PathBlock active={isReview} done={false} color="#7a1b4c" onSelect={() => go(steps.length)}
            collapsed={
              <>
                <span className="grid size-[1.125rem] shrink-0 place-items-center rounded-full border-2 border-line-strong text-transparent"><Flag className="size-2.5" strokeWidth={3} /></span>
                <span className="text-[0.8125rem] font-semibold text-ink-soft">Afronden</span>
              </>
            }
          >
            <ReviewCard meeting={m} onBack={() => go(steps.length - 1)} onEnd={onEnd} />
          </PathBlock>
        </ol>

        <div className="mt-3 px-1">
          <AnimatePresence initial={false} mode="wait">
            {addingTo ? (
              <QuickForm
                key="add"
                label="Punt toevoegen aan dit overleg"
                placeholder="Agendapunt"
                withNote
                notePlaceholder="Toelichting (optioneel) — waar gaat het over, wat moet eruit komen?"
                withCategory
                onCancel={() => setAddingTo(null)}
                onSubmit={(v) => {
                  const sec = m.sections.find((s) => s.categoryId === v.categoryId)
                  if (sec) addItemToSection(m.id, sec.id, v.title, v.note || undefined)
                  setAddingTo(null)
                }}
              />
            ) : (
              <button key="btn" onClick={() => setAddingTo('nieuw')} className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-[0.75rem] font-semibold text-ink-faint transition-colors hover:bg-ground hover:text-ink">
                <Plus className="size-3.5" strokeWidth={2.4} />
                Punt toevoegen
              </button>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Lane>
  )
}

function Marker({ done }: { done: boolean }) {
  return (
    <span className={`grid size-[1.125rem] shrink-0 place-items-center rounded-full ${done ? 'bg-rose text-white' : 'border-2 border-line-strong'}`}>
      {done && <Check className="size-2.5" strokeWidth={3.5} />}
    </span>
  )
}

/** Eén stap als blok: dicht is het een regel, open wordt het de werkplek. */
function PathBlock({ active, done, color, onSelect, collapsed, children }: { active: boolean; done: boolean; color: string; onSelect: () => void; collapsed: ReactNode; children: ReactNode }) {
  return (
    <motion.li
      layout
      data-active={active}
      transition={{ type: 'spring', bounce: 0, duration: 0.45 }}
      className={`overflow-hidden rounded-2xl transition-[box-shadow] duration-300 ${active ? 'bg-surface' : done ? 'bg-ground/60' : 'bg-ground'}`}
      style={{ boxShadow: active ? `0 0 0 1.5px ${tint(color, 55)}, var(--shadow-float)` : 'none' }}
    >
      {active ? (
        <motion.div key="open" layout="position" initial={{ opacity: 0, filter: 'blur(3px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} transition={{ duration: 0.28, ease: EASE, delay: 0.08 }} className="p-4">
          {children}
        </motion.div>
      ) : (
        <motion.button key="closed" layout="position" onClick={onSelect} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2, ease: EASE }} className="flex w-full cursor-pointer items-center gap-2.5 px-3 py-2.5 text-left transition-colors duration-150 hover:bg-ground-deep active:scale-[0.995]">
          {collapsed}
        </motion.button>
      )}
    </motion.li>
  )
}

/* ── Eén stap ──────────────────────────────────────────────────── */

function StepCard({ meeting: m, section, item, stepNo, stepTotal, onPrev, onNext, isLast }: { meeting: Meeting; section: MeetingSection; item?: MeetingItem; stepNo: number; stepTotal: number; onPrev?: () => void; onNext: () => void; isLast: boolean }) {
  const { agendapunt, updateItem, updateSection, addActie, addBesluit, categoryColor } = useStore()
  const { flash } = useTafel()
  const sectionColor = categoryColor(section.categoryId)
  const punt = agendapunt(item?.agendapuntId)
  const initial = item ? item.notes : section.notes
  const [notes, setNotes] = useState(initial)
  const notesRef = useRef(notes)
  notesRef.current = notes
  const [adding, setAdding] = useState<null | 'actie' | 'besluit'>(null)
  const isOpening = section.categoryId === 'c-opening'
  const isRondvraag = section.categoryId === 'c-rondvraag'

  const persist = () => {
    if (item) updateItem(m.id, section.id, item.id, { notes: notesRef.current })
    else updateSection(m.id, section.id, { notes: notesRef.current })
  }
  useEffect(() => {
    const t = setTimeout(() => { if (notesRef.current !== initial) persist() }, 400)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notes])
  useEffect(() => () => persist(), []) // eslint-disable-line react-hooks/exhaustive-deps

  const finish = () => {
    persist()
    if (item) updateItem(m.id, section.id, item.id, { status: 'besproken', notes: notesRef.current })
    onNext()
  }

  return (
    <div>
      <p className="flex flex-wrap items-center gap-2 text-[0.6875rem] font-semibold">
        <span className="rounded-md bg-rose-soft px-1.5 py-px text-rose-deep">Stap {stepNo}/{stepTotal}</span>
        {item ? <span style={{ color: sectionColor }}>{section.title}</span> : <span className="text-ink-faint">Vast onderdeel</span>}
      </p>
      <h3 className="mt-1.5 text-[1.25rem] leading-[1.2] font-bold tracking-[-0.02em] text-balance">{item ? item.title : section.title}</h3>
      {punt && (punt.toelichting || punt.ingebrachtDoor) && (
        <p className="mt-2 text-[0.8125rem] leading-relaxed text-ink-soft">
          {punt.toelichting}
          {punt.ingebrachtDoor && <span className="text-ink-faint"> {punt.toelichting ? '· ' : ''}Ingebracht door {punt.ingebrachtDoor}</span>}
        </p>
      )}

      {isOpening && <OpeningSummary meeting={m} />}
      {item && <PreviousNotes agendapuntId={item.agendapuntId} currentMeetingId={m.id} />}

      <div className="mt-4 rounded-xl bg-ground p-3.5 transition-shadow focus-within:ring-[3px] focus-within:ring-rose/15">
        <label htmlFor="stap-notities" className="mb-1 block text-[0.75rem] font-semibold text-ink-faint">Besproken</label>
        <textarea id="stap-notities" value={notes} onChange={(e) => setNotes(e.target.value)} onBlur={persist} placeholder={isOpening ? 'Mededelingen en opening…' : isRondvraag ? 'Wat kwam er in de rondvraag naar voren?' : 'Typ mee — dit wordt de notuletekst van dit punt…'} className="min-h-24 w-full resize-none bg-transparent text-[0.9375rem] leading-relaxed text-ink placeholder:text-ink-faint focus:outline-none" />
      </div>

      {!isOpening && !isRondvraag && <CategoryActions categoryId={section.categoryId} meetingId={m.id} />}

      <AnimatePresence initial={false} mode="wait">
        {adding === 'actie' && (
          <QuickForm key="actie" label={item ? 'Nieuwe actie uit dit punt' : `Nieuwe actie · ${section.title}`} placeholder="Wat moet er gebeuren?" extraPlaceholder="Door — bijv. Ineke of Teammanagers" withDate withNote submitLabel="Actie vastleggen" onCancel={() => setAdding(null)}
            onSubmit={(v) => { const a = addActie({ title: v.title, categoryId: section.categoryId === 'c-opening' || section.categoryId === 'c-rondvraag' ? 'c-overig' : section.categoryId, agendapuntId: item?.agendapuntId, meetingId: m.id, door: v.extra || undefined, deadline: v.date || undefined, toelichting: v.note || undefined }); flash(a.id); setAdding(null) }} />
        )}
        {adding === 'besluit' && (
          <QuickForm key="besluit" tone="plum" label={item ? 'Besluit uit dit punt' : `Besluit · ${section.title}`} placeholder={`Wat heeft ${APP.group} besloten?`} extraPlaceholder="Onderbouwing (optioneel)" submitLabel="Besluit vastleggen" onCancel={() => setAdding(null)}
            onSubmit={(v) => { const b = addBesluit({ title: v.title, categoryId: section.categoryId === 'c-opening' || section.categoryId === 'c-rondvraag' ? 'c-overig' : section.categoryId, agendapuntId: item?.agendapuntId, meetingId: m.id, toelichting: v.extra || undefined }); flash(b.id); setAdding(null) }} />
        )}
      </AnimatePresence>

      {adding === null && (
        <div className="mt-3">
          <div className="flex gap-2">
            <button onClick={() => setAdding('actie')} className="group inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-rose/25 bg-rose-wash px-3 py-2.5 text-sm font-semibold text-rose-deep transition-[transform,background-color] duration-150 hover:bg-rose-soft active:scale-[0.97]">
              <ListPlus className="size-4 transition-transform group-hover:-translate-y-px" strokeWidth={2.2} />Actie
            </button>
            <button onClick={() => setAdding('besluit')} className="group inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-plum/20 bg-plum-soft/70 px-3 py-2.5 text-sm font-semibold text-plum transition-[transform,background-color] duration-150 hover:bg-plum-soft active:scale-[0.97]">
              <Gavel className="size-4 transition-transform group-hover:-translate-y-px" strokeWidth={2.2} />Besluit
            </button>
          </div>
          <p className="mt-1.5 text-center text-[0.6875rem] text-ink-faint">Leg vast wat uit dit punt volgt — het verschijnt meteen rechts in de lijst.</p>
        </div>
      )}

      {isRondvraag && <NextTimeForm />}

      {item && (
        <div className="mt-4 flex rounded-xl bg-ground p-1 text-xs font-semibold">
          {(['afgehandeld', 'blijft_staan'] as const).map((o) => {
            const on = item.outcome === o
            return (
              <button key={o} onClick={() => updateItem(m.id, section.id, item.id, { outcome: o })} className={`relative flex-1 cursor-pointer rounded-lg px-2 py-1.5 transition-colors duration-150 ${on ? 'text-ink' : 'text-ink-faint hover:text-ink-soft'}`}>
                {on && <motion.span layoutId={`outcome-${item.id}`} className="absolute inset-0 rounded-lg bg-surface shadow-[0_1px_3px_rgba(58,18,41,0.12)]" transition={{ type: 'spring', bounce: 0, duration: 0.3 }} />}
                <span className="relative">{o === 'afgehandeld' ? 'Hierna van de agenda' : 'Blijft op de agenda'}</span>
              </button>
            )
          })}
        </div>
      )}

      <div className="mt-4 flex items-center justify-between">
        {onPrev ? <button className={btnGhost} onClick={() => { persist(); onPrev() }}><ArrowLeft className="size-4" strokeWidth={2} />Vorige</button> : <span />}
        <motion.button whileTap={{ scale: 0.97 }} transition={SPRING} className={btnDark} onClick={finish}>
          {isLast ? 'Naar afronden' : item ? 'Punt besproken' : 'Volgende'}<ArrowRight className="size-4" strokeWidth={2.4} />
        </motion.button>
      </div>
    </div>
  )
}

/* ── Slimme contextblokken ─────────────────────────────────────── */

function OpeningSummary({ meeting: m }: { meeting: Meeting }) {
  const { db } = useStore()
  const prev = db.meetings.filter((x) => x.status === 'afgerond').sort((a, b) => b.date.localeCompare(a.date))[0]
  const since = prev?.date ?? '0000'
  const afgerond = db.acties.filter((a) => (a.completedAt ?? '') > since).length
  const laat = db.acties.filter((a) => a.status !== 'afgerond' && a.deadline && deadlineLabel(a.deadline).late).length
  const nieuw = db.agendapunten.filter((p) => p.createdAt > since && p.status === 'open').length
  const open = db.acties.filter((a) => a.status !== 'afgerond').length
  return (
    <div className="mt-4 flex items-start gap-3 rounded-xl border border-line/80 bg-surface px-3.5 py-3 text-[0.8125rem] leading-relaxed text-ink-soft">
      <Sparkles className="mt-0.5 size-4 shrink-0 text-rose" strokeWidth={2} />
      <p>
        <span className="font-bold text-ink">Sinds {prev ? `het overleg van ${formatShort(prev.date)}` : 'de start'}:</span>{' '}
        {afgerond} {afgerond === 1 ? 'actie' : 'acties'} afgerond, {open} nog open{laat > 0 && <span className="font-semibold text-danger"> waarvan {laat} te laat</span>}
        {nieuw > 0 && <>, {nieuw} {nieuw === 1 ? 'nieuw agendapunt' : 'nieuwe agendapunten'}</>}.
      </p>
    </div>
  )
}

function PreviousNotes({ agendapuntId, currentMeetingId }: { agendapuntId: string; currentMeetingId: string }) {
  const { db } = useStore()
  const [open, setOpen] = useState(false)
  const prev = db.meetings.filter((x) => x.status === 'afgerond' && x.id !== currentMeetingId).sort((a, b) => b.date.localeCompare(a.date))
    .flatMap((mm) => mm.sections.flatMap((s) => s.items.filter((i) => i.agendapuntId === agendapuntId && i.notes.trim()).map((i) => ({ date: mm.date, notes: i.notes }))))
  if (prev.length === 0) return null
  const last = prev[0]
  return (
    <div className="mt-3 rounded-xl border border-line/80 bg-surface">
      <button onClick={() => setOpen((v) => !v)} className="flex w-full cursor-pointer items-center gap-2 px-3.5 py-2 text-left text-[0.75rem] font-semibold text-ink-soft hover:text-ink">
        <History className="size-3.5 text-ink-faint" strokeWidth={2} />
        Vorige keer besproken · {formatShort(last.date)}
        <ChevronDown className={`ml-auto size-3.5 text-ink-faint transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22, ease: EASE }} className="overflow-hidden">
            <div className="space-y-2 px-3.5 pb-3">
              {prev.slice(0, 3).map((p, i) => (
                <p key={i} className="text-[0.8125rem] leading-relaxed text-ink-soft"><span className="font-semibold text-ink-faint">{formatShort(p.date)} · </span>{p.notes}</p>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {!open && <p className="line-clamp-1 px-3.5 pb-2 text-[0.8125rem] text-ink-faint">{last.notes}</p>}
    </div>
  )
}

/** Open acties van deze categorie: even langslopen en bijwerken terwijl je erover praat. */
function CategoryActions({ categoryId, meetingId }: { categoryId: string; meetingId: string }) {
  const { db, setActieStatus } = useStore()
  const { openDetail } = useTafel()
  const items = db.acties.filter((a) => a.categoryId === categoryId && a.status !== 'afgerond' && a.meetingId !== meetingId).sort((a, b) => (a.deadline ?? '9999').localeCompare(b.deadline ?? '9999'))
  if (items.length === 0) return null
  return (
    <div className="mt-3 rounded-xl border border-line/80 bg-surface">
      <p className="flex items-center gap-2 px-3.5 pt-2.5 pb-1 text-[0.75rem] font-semibold text-ink-faint">
        <ListTodo className="size-3.5" strokeWidth={2} />Lopende acties in deze categorie · {items.length}
      </p>
      <ul className="pb-1">
        {items.map((a) => {
          const dl = a.deadline ? deadlineLabel(a.deadline) : null
          return (
            <li key={a.id} className="flex items-start gap-2.5 px-3.5 py-1.5">
              <span className="mt-0.5"><StatusDot status={a.status} size="size-5" onCycle={(s) => setActieStatus(a.id, s, meetingId)} /></span>
              <button onClick={() => openDetail({ kind: 'actie', id: a.id })} className="min-w-0 flex-1 cursor-pointer text-left">
                <span className="block truncate text-[0.8125rem] font-semibold text-ink hover:text-rose-deep">{a.title}</span>
                <span className="flex gap-2 text-[0.6875rem] text-ink-faint">
                  {a.door && <span className="font-semibold text-ink-soft">{a.door}</span>}
                  {dl && <span className={`inline-flex items-center gap-1 ${dl.late ? 'font-bold text-danger' : ''}`}><CalendarClock className="size-3" strokeWidth={2} />{dl.text}</span>}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      <p className="px-3.5 pb-2 text-[0.6875rem] text-ink-faint">Klik op de dot om de status bij te werken.</p>
    </div>
  )
}

/** Rondvraag: iets voor de volgende keer? Direct op de agenda. */
function NextTimeForm() {
  const { addAgendapunt } = useStore()
  const [open, setOpen] = useState(false)
  const [added, setAdded] = useState<string[]>([])
  return (
    <div className="mt-3">
      <AnimatePresence initial={false}>
        {open ? (
          <QuickForm key="f" label="Agendapunt voor het volgende overleg" placeholder="Agendapunt" extraPlaceholder="Ingebracht door" withNote notePlaceholder="Toelichting (optioneel) — waar gaat het over, wat moet eruit komen?" withCategory onCancel={() => setOpen(false)}
            onSubmit={(v) => { addAgendapunt({ title: v.title, categoryId: v.categoryId ?? 'c-overig', ingebrachtDoor: v.extra || undefined, toelichting: v.note || undefined }); setAdded((x) => [...x, v.title]); setOpen(false) }} />
        ) : (
          <button key="b" onClick={() => setOpen(true)} className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-ink-soft transition-colors hover:bg-ground hover:text-ink">
            <Plus className="size-3.5" strokeWidth={2.2} />Punt voor het volgende overleg
          </button>
        )}
      </AnimatePresence>
      {added.length > 0 && <p className="mt-1.5 text-[0.6875rem] text-ink-faint">Op de agenda voor volgende keer: {added.join(', ')}</p>}
    </div>
  )
}

function ReviewCard({ meeting: m, onBack, onEnd }: { meeting: Meeting; onBack: () => void; onEnd: () => void }) {
  const { db } = useStore()
  const items = m.sections.flatMap((s) => s.items)
  const besproken = items.filter((i) => i.status === 'besproken' || i.notes.trim())
  const af = besproken.filter((i) => i.status === 'besproken' && i.outcome === 'afgehandeld').length
  const acties = db.acties.filter((a) => a.meetingId === m.id).length
  const besluiten = db.besluiten.filter((b) => b.meetingId === m.id).length
  const open = items.filter((i) => i.status !== 'besproken' && !i.notes.trim())
  return (
    <div>
      <p className="text-[0.75rem] font-semibold text-plum">Afronden</p>
      <h3 className="mt-2 text-[1.375rem] leading-[1.2] font-bold tracking-[-0.02em]">Klaar om af te ronden?</h3>
      <p className="mt-3 rounded-xl bg-ground p-4 text-[0.9375rem] leading-relaxed">
        Jullie bespraken <strong>{besproken.length} van de {items.length} punten</strong>{af > 0 && <>, waarvan <strong>{af}</strong> van de agenda {af === 1 ? 'gaat' : 'gaan'}</>}. Er {acties === 1 ? 'rolde' : 'rolden'} <strong>{acties} {acties === 1 ? 'actie' : 'acties'}</strong> en <strong>{besluiten} {besluiten === 1 ? 'besluit' : 'besluiten'}</strong> uit dit overleg. De notule staat direct klaar en blijft aanpasbaar.
      </p>
      {open.length > 0 && (
        <div className="mt-3 rounded-xl border border-line/80 bg-surface px-4 py-3 text-sm">
          <p className="font-bold text-ink-soft">Niet aan toegekomen</p>
          <ul className="mt-1 text-ink-faint">{open.map((i) => <li key={i.id}>· {i.title}</li>)}</ul>
          <p className="mt-1.5 text-xs text-ink-faint">Deze punten blijven gewoon op de agenda staan.</p>
        </div>
      )}
      <div className="mt-4 flex items-center justify-between">
        <button className={btnGhost} onClick={onBack}><ArrowLeft className="size-4" strokeWidth={2} />Terug</button>
        <button className={btnPrimary} onClick={onEnd}><Flag className="size-4" strokeWidth={2.4} />Afronden & notule openen</button>
      </div>
    </div>
  )
}
