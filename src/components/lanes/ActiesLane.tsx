import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CalendarClock, ListTodo, Plus } from 'lucide-react'
import { useStore } from '../../data/store'
import type { Actie } from '../../types'
import { useTafel } from '../tafel-context'
import { EASE, SPRING, StatusDot, iconBtn } from '../ui'
import { CollapsibleGroup, Lane, LaneSectionTitle, LaneToggle, MeetingBox, useOpenGroups, usePersisted } from './Lane'
import { CategoryChip } from '../CategoryChip'
import { QuickForm } from './QuickForm'
import { deadlineLabel } from '../../lib/format'

type Grouping = 'categorie' | 'deadline'

export default function ActiesLane() {
  const { db, addActie, setActieStatus, categories, categoryColor } = useStore()
  const { activeMeetingId, currentAgendapuntId, currentCategoryId, flash, focusCategoryId, setFocusCategory } = useTafel()
  const [adding, setAdding] = useState(false)
  const [showDone, setShowDone] = useState(false)
  const [grouping, setGrouping] = usePersisted<Grouping>('tafel.acties.groep', 'categorie')
  const [isOpen, setOpen] = useOpenGroups('acties')

  const byDeadline = (a: Actie, b: Actie) => (a.deadline ?? '9999').localeCompare(b.deadline ?? '9999')
  const inFocus = useMemo(() => (focusCategoryId ? db.acties.filter((a) => a.categoryId === focusCategoryId) : db.acties), [db.acties, focusCategoryId])
  const open = useMemo(() => inFocus.filter((a) => a.status !== 'afgerond').sort(byDeadline), [inFocus])
  const done = useMemo(() => inFocus.filter((a) => a.status === 'afgerond').sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? '')), [inFocus])
  const fromMeeting = activeMeetingId ? open.filter((a) => a.meetingId === activeMeetingId) : []
  const rest = activeMeetingId ? open.filter((a) => a.meetingId !== activeMeetingId) : open
  const late = open.filter((a) => a.deadline && deadlineLabel(a.deadline).late)

  // Groepen: per categorie (in vaste agendavolgorde) of per urgentie
  const groups = useMemo(() => {
    if (grouping === 'categorie') {
      return categories
        .filter((c) => !c.fixed)
        .map((c) => ({ key: c.id, title: c.name, items: rest.filter((a) => a.categoryId === c.id) }))
        .filter((g) => g.items.length > 0)
    }
    const buckets: { key: string; title: string; test: (a: Actie) => boolean }[] = [
      { key: 'laat', title: 'Te laat', test: (a) => !!a.deadline && deadlineLabel(a.deadline).late },
      { key: 'week', title: 'Deze week', test: (a) => !!a.deadline && !deadlineLabel(a.deadline).late && deadlineLabel(a.deadline).urgent || (!!a.deadline && deadlineLabel(a.deadline).text.startsWith('over')) },
      { key: 'later', title: 'Later', test: (a) => !!a.deadline },
      { key: 'geen', title: 'Zonder deadline', test: () => true },
    ]
    const used = new Set<string>()
    return buckets
      .map((b) => {
        const items = rest.filter((a) => !used.has(a.id) && b.test(a))
        items.forEach((a) => used.add(a.id))
        return { key: b.key, title: b.title, items }
      })
      .filter((g) => g.items.length > 0)
  }, [grouping, rest, categories])

  const statusFn = (id: string, s: Actie['status']) => setActieStatus(id, s, activeMeetingId)

  return (
    <Lane
      title="Acties"
      icon={<ListTodo className="size-4" strokeWidth={2.2} />}
      accent="rose"
      subtitle="Wat er moet gebeuren, en door wie"
      count={<>{open.length} open{late.length > 0 && <span className="text-danger"> · {late.length} te laat</span>}</>}
      actions={
        <>
          <LaneToggle value={grouping} onChange={setGrouping} options={[{ id: 'categorie', label: 'Categorie' }, { id: 'deadline', label: 'Deadline' }]} />
          <button onClick={() => setAdding((v) => !v)} className={`${iconBtn} size-8`} title="Actie toevoegen">
            <Plus className="size-4" strokeWidth={2.25} />
          </button>
        </>
      }
    >
      <AnimatePresence initial={false}>
        {adding && (
          <QuickForm
            key="form"
            label={activeMeetingId ? 'Nieuwe actie uit dit overleg' : 'Nieuwe actie'}
            placeholder="Wat moet er gebeuren?"
            extraPlaceholder="Door — bijv. Ineke of Teammanagers"
            withDate
            withNote
            withCategory
            defaultCategoryId={currentCategoryId}
            onCancel={() => setAdding(false)}
            onSubmit={(v) => {
              const a = addActie({
                title: v.title,
                categoryId: v.categoryId ?? currentCategoryId ?? 'c-overig',
                agendapuntId: currentAgendapuntId,
                meetingId: activeMeetingId,
                door: v.extra || undefined,
                deadline: v.date || undefined,
                toelichting: v.note || undefined,
              })
              flash(a.id)
              setAdding(false)
            }}
          />
        )}
      </AnimatePresence>

      {open.length === 0 && !adding && !activeMeetingId && (
        <div className="px-6 py-12 text-center">
          <ListTodo className="mx-auto size-6 text-ink-faint" strokeWidth={1.75} />
          <p className="mt-2 text-sm font-semibold text-ink-soft">Geen open acties</p>
          <p className="text-xs text-ink-faint">Acties rollen uit de vergadering, of voeg er een toe met +.</p>
        </div>
      )}

      {activeMeetingId && (
        <>
          <MeetingBox count={fromMeeting.length} empty="Nog geen acties vastgelegd. Wat je nu toevoegt, komt hier te staan.">
            <ActieList items={fromMeeting} onStatus={statusFn} showCategory inBox />
          </MeetingBox>
          {rest.length > 0 && <LaneSectionTitle count={rest.length}>Lopende acties</LaneSectionTitle>}
        </>
      )}
      {groups.map((g) => {
        const lateHere = g.items.filter((x) => x.deadline && deadlineLabel(x.deadline).late).length
        const key = `${grouping}:${g.key}`
        const open = isOpen(key, focusCategoryId === g.key || lateHere > 0)
        return (
          <CollapsibleGroup
            key={key}
            title={g.title}
            count={g.items.length}
            open={open}
            onToggle={() => setOpen(key, !open)}
            tone={g.key === 'laat' ? 'alert' : 'default'}
            color={grouping === 'categorie' ? categoryColor(g.key) : undefined}
            focused={focusCategoryId === g.key}
            onFocus={grouping === 'categorie' ? () => setFocusCategory(focusCategoryId === g.key ? undefined : g.key) : undefined}
            badge={lateHere > 0 && g.key !== 'laat' ? <span className="ml-1 rounded-md bg-danger-soft px-1.5 py-px text-[0.625rem] font-bold text-danger">{lateHere} te laat</span> : undefined}
          >
            <ActieList items={g.items} onStatus={statusFn} showCategory={grouping !== 'categorie'} />
          </CollapsibleGroup>
        )
      })}

      {done.length > 0 && (
        <div className="mt-3 border-t border-line/70">
          <button onClick={() => setShowDone((v) => !v)} className="flex w-full cursor-pointer items-center justify-between px-4 py-2.5 text-[0.75rem] font-semibold text-ink-faint transition-colors hover:text-ink-soft">
            Afgerond · {done.length}
            <span className="text-[0.6875rem] font-medium">{showDone ? 'verbergen' : 'tonen'}</span>
          </button>
          <AnimatePresence initial={false}>
            {showDone && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.24, ease: EASE }} className="overflow-hidden">
                <ActieList items={done} onStatus={(id, s) => setActieStatus(id, s)} showCategory />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </Lane>
  )
}

function ActieList({ items, onStatus, showCategory, inBox }: { items: Actie[]; onStatus: (id: string, s: Actie['status']) => void; showCategory?: boolean; inBox?: boolean }) {
  const { openDetail, isFlashed } = useTafel()
  return (
    <ul>
      <AnimatePresence initial={items.some((x) => isFlashed(x.id))}>
        {items.map((a) => {
          const dl = a.deadline && a.status !== 'afgerond' ? deadlineLabel(a.deadline) : null
          const fresh = isFlashed(a.id)
          return (
            <motion.li key={a.id} layout initial={fresh ? { opacity: 0, x: -64, scale: 0.96 } : { opacity: 0, y: -6 }} animate={{ opacity: 1, x: 0, y: 0, scale: 1 }} exit={{ opacity: 0, height: 0 }} transition={fresh ? SPRING : { duration: 0.2, ease: EASE }}>
              <motion.div
                initial={{ backgroundColor: fresh ? 'rgba(253,227,235,0.95)' : 'rgba(253,227,235,0)' }}
                animate={{ backgroundColor: 'rgba(253,227,235,0)' }}
                transition={{ duration: 2.4, ease: 'easeOut' }}
                className={`mx-1.5 flex items-start gap-3 rounded-xl px-2.5 py-2.5 transition-colors duration-100 ${inBox ? 'hover:bg-surface/80 active:bg-surface' : 'hover:bg-rose-wash active:bg-rose-soft/60'}`}
                onClick={() => openDetail({ kind: 'actie', id: a.id })}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDetail({ kind: 'actie', id: a.id }) } }}
                role="button"
                tabIndex={0}
              >
                <span className="mt-0.5"><StatusDot status={a.status} onCycle={(s) => onStatus(a.id, s)} /></span>
                <span className="min-w-0 flex-1 cursor-pointer">
                  <span className={`block text-[0.875rem] leading-snug font-semibold ${a.status === 'afgerond' ? 'text-ink-faint line-through decoration-line-strong' : 'text-ink'}`}>{a.title}</span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-ink-faint">
                    {a.door && <span className="font-semibold text-ink-soft">{a.door}</span>}
                    {dl && (
                      <span className={`inline-flex items-center gap-1 ${dl.late ? 'font-bold text-danger' : dl.urgent ? 'font-semibold text-rose-deep' : ''}`}>
                        <CalendarClock className="size-3" strokeWidth={2} />
                        {dl.text}
                      </span>
                    )}
                    {showCategory && <CategoryChip categoryId={a.categoryId} />}
                  </span>
                </span>
              </motion.div>
            </motion.li>
          )
        })}
      </AnimatePresence>
    </ul>
  )
}
