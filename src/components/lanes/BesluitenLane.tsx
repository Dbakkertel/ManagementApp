import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Gavel, Plus } from 'lucide-react'
import { useStore } from '../../data/store'
import type { Besluit } from '../../types'
import { useTafel } from '../tafel-context'
import { EASE, SPRING, iconBtn } from '../ui'
import { CollapsibleGroup, Lane, LaneSectionTitle, LaneToggle, MeetingBox, useOpenGroups, usePersisted } from './Lane'
import { CategoryChip } from '../CategoryChip'
import { QuickForm } from './QuickForm'
import { APP } from '../../config'
import { formatMonth, formatShort } from '../../lib/format'

type Grouping = 'categorie' | 'datum'

export default function BesluitenLane() {
  const { db, addBesluit, categories, categoryColor } = useStore()
  const { activeMeetingId, currentAgendapuntId, currentCategoryId, flash, focusCategoryId, setFocusCategory } = useTafel()
  const [adding, setAdding] = useState(false)
  const [grouping, setGrouping] = usePersisted<Grouping>('tafel.besluiten.groep', 'categorie')
  const [isOpen, setOpen] = useOpenGroups('besluiten')

  const sorted = useMemo(() => db.besluiten.filter((b) => !focusCategoryId || b.categoryId === focusCategoryId).sort((a, b) => b.date.localeCompare(a.date)), [db.besluiten, focusCategoryId])
  const fromMeeting = activeMeetingId ? sorted.filter((b) => b.meetingId === activeMeetingId) : []
  const rest = activeMeetingId ? sorted.filter((b) => b.meetingId !== activeMeetingId) : sorted

  const groups = useMemo(() => {
    if (grouping === 'categorie') {
      return categories.filter((c) => !c.fixed).map((c) => ({ key: c.id, title: c.name, items: rest.filter((b) => b.categoryId === c.id) })).filter((g) => g.items.length > 0)
    }
    const map = new Map<string, Besluit[]>()
    for (const b of rest) { const k = b.date.slice(0, 7); map.set(k, [...(map.get(k) ?? []), b]) }
    return [...map.entries()].map(([k, items]) => ({ key: k, title: formatMonth(items[0].date), items }))
  }, [grouping, rest, categories])

  return (
    <Lane
      title="Besluiten"
      icon={<Gavel className="size-4" strokeWidth={2.2} />}
      accent="plum"
      subtitle={`Wat ${APP.group} heeft vastgesteld`}
      count={sorted.length}
      actions={
        <>
          <LaneToggle value={grouping} onChange={setGrouping} options={[{ id: 'categorie', label: 'Categorie' }, { id: 'datum', label: 'Datum' }]} />
          <button onClick={() => setAdding((v) => !v)} className={`${iconBtn} size-8`} title="Besluit toevoegen">
            <Plus className="size-4" strokeWidth={2.25} />
          </button>
        </>
      }
    >
      <AnimatePresence initial={false}>
        {adding && (
          <QuickForm
            key="form"
            tone="plum"
            label={activeMeetingId ? 'Besluit uit dit overleg' : 'Nieuw besluit'}
            placeholder="Wat is besloten?"
            extraPlaceholder="Onderbouwing (optioneel)"
            withCategory
            defaultCategoryId={currentCategoryId}
            onCancel={() => setAdding(false)}
            onSubmit={(v) => {
              const b = addBesluit({ title: v.title, categoryId: v.categoryId ?? currentCategoryId ?? 'c-overig', agendapuntId: currentAgendapuntId, meetingId: activeMeetingId, toelichting: v.extra || undefined })
              flash(b.id)
              setAdding(false)
            }}
          />
        )}
      </AnimatePresence>

      {sorted.length === 0 && !adding && !activeMeetingId && (
        <div className="px-6 py-12 text-center">
          <Gavel className="mx-auto size-6 text-ink-faint" strokeWidth={1.75} />
          <p className="mt-2 text-sm font-semibold text-ink-soft">Nog geen besluiten</p>
          <p className="text-xs text-ink-faint">Besluiten leg je vast tijdens de vergadering.</p>
        </div>
      )}

      {activeMeetingId && (
        <>
          <MeetingBox tone="plum" count={fromMeeting.length} empty="Nog geen besluiten vastgelegd.">
            <BesluitList items={fromMeeting} showCategory inBox />
          </MeetingBox>
          {rest.length > 0 && <LaneSectionTitle count={rest.length}>Eerdere besluiten</LaneSectionTitle>}
        </>
      )}
      {groups.map((g) => {
        const key = `${grouping}:${g.key}`
        const open = isOpen(key, focusCategoryId === g.key)
        return (
          <CollapsibleGroup
            key={key}
            title={g.title}
            count={g.items.length}
            open={open}
            onToggle={() => setOpen(key, !open)}
            color={grouping === 'categorie' ? categoryColor(g.key) : undefined}
            focused={focusCategoryId === g.key}
            onFocus={grouping === 'categorie' ? () => setFocusCategory(focusCategoryId === g.key ? undefined : g.key) : undefined}
          >
            <BesluitList items={g.items} showCategory={grouping !== 'categorie'} />
          </CollapsibleGroup>
        )
      })}
    </Lane>
  )
}

function BesluitList({ items, showCategory, inBox }: { items: Besluit[]; showCategory?: boolean; inBox?: boolean }) {
  const { openDetail, isFlashed } = useTafel()
  const { agendapunt, categoryColor } = useStore()
  return (
    <ul>
      <AnimatePresence initial={items.some((x) => isFlashed(x.id))}>
        {items.map((b) => {
          const fresh = isFlashed(b.id)
          const punt = agendapunt(b.agendapuntId)?.title
          return (
            <motion.li key={b.id} layout initial={fresh ? { opacity: 0, x: -64, scale: 0.96 } : { opacity: 0, y: -6 }} animate={{ opacity: 1, x: 0, y: 0, scale: 1 }} exit={{ opacity: 0, height: 0 }} transition={fresh ? SPRING : { duration: 0.2, ease: EASE }}>
              <motion.button
                initial={{ backgroundColor: fresh ? 'rgba(244,226,235,0.95)' : 'rgba(244,226,235,0)' }}
                animate={{ backgroundColor: 'rgba(244,226,235,0)' }}
                transition={{ duration: 2.4, ease: 'easeOut' }}
                onClick={() => openDetail({ kind: 'besluit', id: b.id })}
                className={`mx-1.5 flex w-[calc(100%-0.75rem)] cursor-pointer items-start gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors duration-100 ${inBox ? 'hover:bg-surface/80 active:bg-surface' : 'hover:bg-plum-soft/60 active:bg-plum-soft'}`}
              >
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-md text-white" style={{ background: categoryColor(b.categoryId) }}><Gavel className="size-3" strokeWidth={2.4} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[0.875rem] leading-snug font-semibold text-ink">{b.title}</span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-ink-faint">
                    {formatShort(b.date)}
                    {punt && <span className="truncate">· {punt}</span>}
                    {showCategory && <CategoryChip categoryId={b.categoryId} />}
                  </span>
                </span>
              </motion.button>
            </motion.li>
          )
        })}
      </AnimatePresence>
    </ul>
  )
}
