import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, type PanInfo, type Variants } from 'framer-motion'
import { ArrowUpRight, CalendarPlus, Check, Gavel, ListPlus, ListTodo, MessageSquarePlus, RotateCcw, X } from 'lucide-react'
import { useStore } from '../data/store'
import type { Actie, ActieStatus, Agendapunt, Besluit } from '../types'
import { useTafel, type DetailRef } from './tafel-context'
import { ConfirmDelete, STATUS_META, StatusIcon, inputQuiet } from './ui'
import { DateField, SelectField } from './fields'
import { tint } from '../lib/category'
import { APP } from '../config'
import { capitalize, deadlineLabel, formatLong, formatShort } from '../lib/format'

// Apple-achtige sheet: veer zonder overshoot, 1:1 slepen naar rechts, sluiten op snelheid of afstand
const SHEET_SPRING = { type: 'spring', bounce: 0, duration: 0.42 } as const
const stagger = { animate: { transition: { staggerChildren: 0.035, delayChildren: 0.08 } } }
const rise: Variants = { initial: { opacity: 0, y: 10, filter: 'blur(4px)' }, animate: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.32, ease: [0.23, 1, 0.32, 1] } } }

export default function DetailSheet({ detail, onClose }: { detail: DetailRef | null; onClose: () => void }) {
  const { agendapunt, actie, besluit } = useStore()
  const target = detail ? (detail.kind === 'agendapunt' ? agendapunt(detail.id) : detail.kind === 'actie' ? actie(detail.id) : besluit(detail.id)) : undefined
  const open = !!detail && !!target

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.velocity.x > 400 || info.offset.x > 160) onClose()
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
            tabIndex={-1}
            ref={(el) => { if (el && document.activeElement === document.body) el.focus({ preventScroll: true }) }}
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
              {detail!.kind === 'agendapunt' && <AgendapuntSheet p={target as Agendapunt} onClose={onClose} />}
              {detail!.kind === 'actie' && <ActieSheet a={target as Actie} onClose={onClose} />}
              {detail!.kind === 'besluit' && <BesluitSheet b={target as Besluit} onClose={onClose} />}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}

/* ── Bouwstenen ────────────────────────────────────────────────── */

function SheetHead({ tag, tone, categoryId, onClose, children }: { tag: string; tone: 'rose' | 'plum' | 'ink'; categoryId?: string; onClose: () => void; children: React.ReactNode }) {
  const { category, categoryColor } = useStore()
  const chip = tone === 'rose' ? 'bg-rose text-white' : tone === 'plum' ? 'bg-plum text-blush' : 'bg-ink text-blush'
  const naam = category(categoryId)?.name
  const kleur = categoryColor(categoryId)
  return (
    <div className="shrink-0 px-6 pt-5 pb-5" style={{ background: categoryId ? tint(kleur, 10) : undefined }}>
      <div className="flex items-center gap-2">
        <span className={`rounded-md px-2 py-0.5 text-[0.6875rem] font-semibold ${chip}`}>{tag}</span>
        {naam && (
          <span className="inline-flex items-center gap-1.5 rounded-md bg-surface/80 px-2 py-0.5 text-[0.6875rem] font-semibold" style={{ color: kleur }}>
            <span className="size-1.5 rounded-full" style={{ background: kleur }} />
            {naam}
          </span>
        )}
        <button onClick={onClose} className="ml-auto grid size-8 cursor-pointer place-items-center rounded-lg text-ink-faint transition-[background-color,transform] duration-150 hover:bg-surface/80 active:scale-90" title="Sluiten (Esc of naar rechts slepen)">
          <X className="size-4" strokeWidth={2} />
        </button>
      </div>
      {children}
    </div>
  )
}

function Title({ value, onSave }: { value: string; onSave: (t: string) => void }) {
  return (
    <textarea
      key={value}
      defaultValue={value}
      rows={1}
      onBlur={(e) => { const t = e.target.value.trim(); if (t && t !== value) onSave(t) }}
      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); (e.target as HTMLTextAreaElement).blur() } }}
      className="mt-3 -mx-1.5 block w-[calc(100%+0.75rem)] resize-none rounded-lg bg-transparent px-1.5 text-[1.375rem] leading-[1.2] font-bold tracking-[-0.02em] text-ink transition-colors hover:bg-surface/60 focus:bg-surface/80 focus:outline-none"
    />
  )
}

/** Spec-rij: label links, bewerkbare waarde rechts, hairline eronder. */
function Spec({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <motion.div variants={rise} className="flex min-h-11 items-center gap-4 border-b border-line/70 py-2">
      <span className="w-24 shrink-0 text-[0.7812rem] font-medium text-ink-faint">{label}</span>
      <div className="min-w-0 flex-1 text-right text-sm">{children}</div>
    </motion.div>
  )
}
const specInput = `${inputQuiet} rounded-md px-1.5 py-1 text-right text-sm font-semibold transition-colors hover:bg-ground focus:bg-ground`

function Section({ title, children, right }: { title: string; children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <motion.section variants={rise} className="mt-6">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-[0.7812rem] font-semibold text-ink-faint">{title}</h3>
        {right}
      </div>
      {children}
    </motion.section>
  )
}

/** Gesegmenteerde status met verschuivende achtergrond. */
function StatusSegment({ value, onChange, options, layoutId }: { value: string; onChange: (v: string) => void; options: { id: string; label: string; icon?: React.ReactNode }[]; layoutId: string }) {
  return (
    <div className="mt-4 flex rounded-xl bg-ground p-1 text-xs font-semibold">
      {options.map((o) => {
        const on = o.id === value
        return (
          <button key={o.id} onClick={() => onChange(o.id)} className={`relative flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 py-2 transition-colors duration-150 ${on ? 'text-ink' : 'text-ink-faint hover:text-ink-soft'}`}>
            {on && <motion.span layoutId={layoutId} className="absolute inset-0 rounded-lg bg-surface shadow-[0_1px_3px_rgba(58,18,41,0.12)]" transition={{ type: 'spring', bounce: 0, duration: 0.35 }} />}
            <span className="relative flex items-center gap-1.5">{o.icon}{o.label}</span>
          </button>
        )
      })}
    </div>
  )
}

function ActionRow({ children }: { children: React.ReactNode }) {
  return <motion.div variants={rise} className="mt-6 flex flex-wrap gap-2">{children}</motion.div>
}
const smartBtn = 'inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink transition-[transform,border-color,background-color] duration-150 hover:border-ink-faint hover:bg-ground active:scale-[0.97]'

function Herkomst({ meetingId, agendapuntId }: { meetingId?: string; agendapuntId?: string }) {
  const { meeting, agendapunt } = useStore()
  const m = meeting(meetingId)
  const p = agendapunt(agendapuntId)
  if (!m && !p) return null
  return (
    <Section title="Herkomst">
      <div className="overflow-hidden rounded-xl border border-line/80">
        {p && (
          <div className="flex items-start gap-3 px-3.5 py-2.5">
            <ListTodo className="mt-0.5 size-4 shrink-0 text-rose" strokeWidth={2} />
            <div className="min-w-0 text-sm"><p className="text-[0.7188rem] font-medium text-ink-faint">Agendapunt</p><p className="font-semibold">{p.title}</p></div>
          </div>
        )}
        {m && (
          <Link to={m.status === 'afgerond' ? `/notulen/${m.id}` : '/'} className="group flex items-center gap-3 border-t border-line/70 px-3.5 py-2.5 transition-colors hover:bg-rose-wash">
            <span className="min-w-0 flex-1 text-sm"><span className="block text-[0.7188rem] font-medium text-ink-faint">Overleg</span><span className="font-semibold">{m.status === 'afgerond' ? capitalize(formatLong(m.date)) : 'Het lopende overleg'}</span></span>
            {m.status === 'afgerond' && <ArrowUpRight className="size-4 text-ink-faint group-hover:text-rose" />}
          </Link>
        )}
      </div>
    </Section>
  )
}

function Footer({ created, onDelete }: { created: string; onDelete: () => void }) {
  return (
    <div className="mt-8 flex items-center justify-between border-t border-line/70 pt-4">
      <p className="text-xs text-ink-faint">Aangemaakt {formatShort(created)}</p>
      <ConfirmDelete onConfirm={onDelete} />
    </div>
  )
}

/* ── Agendapunt ────────────────────────────────────────────────── */

function AgendapuntSheet({ p, onClose }: { p: Agendapunt; onClose: () => void }) {
  const { db, categories, updateAgendapunt, deleteAgendapunt } = useStore()
  const besproken = db.meetings.filter((m) => m.status === 'afgerond').sort((a, b) => b.date.localeCompare(a.date)).flatMap((m) => m.sections.flatMap((s) => s.items.filter((i) => i.agendapuntId === p.id).map((i) => ({ m, i }))))
  const acties = db.acties.filter((a) => a.agendapuntId === p.id)
  const besluiten = db.besluiten.filter((b) => b.agendapuntId === p.id)

  return (
    <>
      <SheetHead tag={p.status === 'open' ? 'Agendapunt' : 'Afgehandeld'} tone="ink" categoryId={p.categoryId} onClose={onClose}>
        <Title value={p.title} onSave={(t) => updateAgendapunt(p.id, { title: t })} />
      </SheetHead>
      <motion.div variants={stagger} initial="initial" animate="animate" className="lane-scroll min-h-0 flex-1 overflow-y-auto px-6 pb-6">
        <motion.div variants={rise}>
          <StatusSegment layoutId="ag-status" value={p.status} onChange={(v) => updateAgendapunt(p.id, { status: v as Agendapunt['status'], afgehandeldAt: v === 'afgehandeld' ? new Date().toISOString().slice(0, 10) : undefined })}
            options={[{ id: 'open', label: 'Op de agenda' }, { id: 'afgehandeld', label: 'Afgehandeld', icon: <Check className="size-3.5" strokeWidth={2.6} /> }]} />
        </motion.div>
        <div className="mt-4">
          <Spec label="Categorie"><SelectField variant="quiet" align="end" value={p.categoryId} options={categories.filter((c) => !c.fixed).map((c) => ({ id: c.id, label: c.name }))} onChange={(id) => updateAgendapunt(p.id, { categoryId: id })} /></Spec>
          <Spec label="Ingebracht door"><input key={`d-${p.id}`} defaultValue={p.ingebrachtDoor ?? ''} placeholder="Naam" onBlur={(e) => updateAgendapunt(p.id, { ingebrachtDoor: e.target.value.trim() || undefined })} className={specInput} /></Spec>
          <Spec label="Op de agenda sinds"><span className="font-semibold text-ink-soft">{capitalize(formatLong(p.createdAt))}</span></Spec>
        </div>
        <Section title="Toelichting">
          <textarea key={`t-${p.id}`} defaultValue={p.toelichting ?? ''} placeholder="Waar gaat het over, wat moet eruit komen?" onBlur={(e) => updateAgendapunt(p.id, { toelichting: e.target.value || undefined })} className="min-h-20 w-full resize-none rounded-xl bg-ground px-3.5 py-2.5 text-sm leading-relaxed text-ink placeholder:text-ink-faint focus:outline-none focus:ring-[3px] focus:ring-rose/15" />
        </Section>
        {(acties.length > 0 || besluiten.length > 0) && (
          <Section title="Hieruit gerold">
            <ul className="overflow-hidden rounded-xl border border-line/80 text-sm">
              {besluiten.map((b) => <li key={b.id} className="flex items-start gap-2.5 border-b border-line/70 px-3.5 py-2 last:border-b-0"><Gavel className="mt-0.5 size-3.5 shrink-0 text-plum" strokeWidth={2} /><span>{b.title}</span></li>)}
              {acties.map((a) => <li key={a.id} className="flex items-start gap-2.5 border-b border-line/70 px-3.5 py-2 last:border-b-0"><ListTodo className="mt-0.5 size-3.5 shrink-0 text-rose" strokeWidth={2} /><span className={a.status === 'afgerond' ? 'text-ink-faint line-through' : ''}>{a.title}{a.door && <span className="text-ink-faint"> · {a.door}</span>}</span></li>)}
            </ul>
          </Section>
        )}
        <Section title="Besproken in">
          {besproken.length === 0 ? <p className="text-sm text-ink-faint">Nog niet in een overleg besproken.</p> : (
            <ul className="space-y-2">
              {besproken.map(({ m, i }) => (
                <li key={i.id}>
                  <Link to={`/notulen/${m.id}`} className="group block rounded-xl border border-line/80 px-3.5 py-2.5 transition-colors hover:border-rose/40 hover:bg-rose-wash">
                    <p className="flex items-center justify-between text-xs font-bold text-ink-soft">{capitalize(formatLong(m.date))}<ArrowUpRight className="size-3.5 text-ink-faint group-hover:text-rose" /></p>
                    {i.notes && <p className="mt-1 line-clamp-3 text-sm text-ink-soft">{i.notes}</p>}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Section>
        <Footer created={p.createdAt} onDelete={() => { deleteAgendapunt(p.id); onClose() }} />
      </motion.div>
    </>
  )
}

/* ── Actie ─────────────────────────────────────────────────────── */

function ActieSheet({ a, onClose }: { a: Actie; onClose: () => void }) {
  const { categories, updateActie, setActieStatus, deleteActie, addOpmerking, updateOpmerking, deleteOpmerking, addAgendapunt, convertActieToBesluit } = useStore()
  const { activeMeetingId, openDetail, flash } = useTafel()
  const [opm, setOpm] = useState('')
  // Tijdens een overleg hoort de opmerking bij dat overleg en komt zo in de notule terecht
  const save = () => { const t = opm.trim(); if (!t) return; addOpmerking(a.id, t, activeMeetingId); setOpm('') }
  const dl = a.deadline && a.status !== 'afgerond' ? deadlineLabel(a.deadline) : null

  return (
    <>
      <SheetHead tag="Actie" tone="rose" categoryId={a.categoryId} onClose={onClose}>
        <Title value={a.title} onSave={(t) => updateActie(a.id, { title: t })} />
        {dl && <p className={`mt-1 text-xs font-semibold ${dl.late ? 'text-danger' : 'text-rose-deep'}`}>{dl.late ? `Deadline ${dl.text}` : `Deadline ${dl.text}`}</p>}
      </SheetHead>
      <motion.div variants={stagger} initial="initial" animate="animate" className="lane-scroll min-h-0 flex-1 overflow-y-auto px-6 pb-6">
        <motion.div variants={rise}>
          <StatusSegment layoutId="actie-status" value={a.status} onChange={(v) => setActieStatus(a.id, v as ActieStatus, activeMeetingId)}
            options={(Object.keys(STATUS_META) as ActieStatus[]).map((s) => ({ id: s, label: STATUS_META[s].label, icon: <StatusIcon status={s} className="size-3.5" /> }))} />
        </motion.div>
        <div className="mt-4">
          <Spec label="Door"><input key={`d-${a.id}`} defaultValue={a.door ?? ''} placeholder="Wie pakt dit op?" onBlur={(e) => updateActie(a.id, { door: e.target.value.trim() || undefined })} className={specInput} /></Spec>
          <Spec label="Deadline"><DateField variant="quiet" align="end" value={a.deadline} onChange={(v) => updateActie(a.id, { deadline: v })} placeholder="Geen deadline" format="long" /></Spec>
          <Spec label="Categorie"><SelectField variant="quiet" align="end" value={a.categoryId} options={categories.filter((c) => !c.fixed).map((c) => ({ id: c.id, label: c.name }))} onChange={(id) => updateActie(a.id, { categoryId: id })} /></Spec>
          {a.completedAt && <Spec label="Afgerond op"><span className="font-semibold text-ok">{capitalize(formatLong(a.completedAt))}</span></Spec>}
        </div>
        <Section title="Toelichting">
          <textarea key={`t-${a.id}`} defaultValue={a.toelichting ?? ''} placeholder="Context of afspraken…" onBlur={(e) => updateActie(a.id, { toelichting: e.target.value || undefined })} className="min-h-16 w-full resize-none rounded-xl bg-ground px-3.5 py-2.5 text-sm leading-relaxed text-ink placeholder:text-ink-faint focus:outline-none focus:ring-[3px] focus:ring-rose/15" />
        </Section>
        <Section title={`Opmerkingen${a.opmerkingen.length ? ` · ${a.opmerkingen.length}` : ''}`}>
          <div className="flex gap-2">
            <input value={opm} onChange={(e) => setOpm(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()} placeholder="Opmerking met datum toevoegen…" className="w-full rounded-xl bg-ground px-3.5 py-2 text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:ring-[3px] focus:ring-rose/15" />
            <button onClick={save} disabled={!opm.trim()} title="Toevoegen" className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-xl bg-rose text-white transition-[transform,background-color] duration-150 hover:bg-rose-deep active:scale-90 disabled:opacity-40"><MessageSquarePlus className="size-4" strokeWidth={2} /></button>
          </div>
          {a.opmerkingen.length > 0 && (
            <ul className="mt-3 space-y-3">
              {[...a.opmerkingen].reverse().map((o) => (
                <li key={o.id} className="group relative flex gap-3">
                  <span className="mt-1.5 flex flex-col items-center"><span className={`size-2 rounded-full ${o.meetingId ? 'bg-rose' : 'bg-line-strong'}`} /><span className="mt-1 w-px flex-1 bg-line/80" /></span>
                  <div className="min-w-0 flex-1 pb-1">
                    <p className="flex items-center gap-1.5 text-[0.6875rem] font-semibold text-ink-faint">
                      <DateField variant="chip" value={o.date.slice(0, 10)} onChange={(v) => v && updateOpmerking(a.id, o.id, { date: v })} clearable={false} quickPicks={false} icon={false} />
                      {o.meetingId && <span className="rounded bg-rose-soft px-1.5 py-px text-[0.625rem] font-bold text-rose-deep">{APP.meetingTitle}</span>}
                    </p>
                    <textarea defaultValue={o.text} rows={1} onBlur={(e) => { const t = e.target.value.trim(); if (t && t !== o.text) updateOpmerking(a.id, o.id, { text: t }) }} className="-mx-1 w-[calc(100%+0.5rem)] resize-none rounded-md bg-transparent px-1 text-sm text-ink transition-colors hover:bg-ground focus:bg-ground focus:outline-none" />
                  </div>
                  <button title="Verwijderen" onClick={() => deleteOpmerking(a.id, o.id)} className="absolute top-0 right-0 cursor-pointer rounded-md p-1 text-ink-faint opacity-0 transition-opacity group-hover:opacity-100 hover:bg-danger-soft hover:text-danger"><X className="size-3" /></button>
                </li>
              ))}
            </ul>
          )}
        </Section>
        <Herkomst meetingId={a.meetingId} agendapuntId={a.agendapuntId} />
        <ActionRow>
          {a.status !== 'afgerond' ? (
            <button className={smartBtn} onClick={() => setActieStatus(a.id, 'afgerond', activeMeetingId)}><Check className="size-3.5 text-ok" strokeWidth={2.4} />Afronden</button>
          ) : (
            <button className={smartBtn} onClick={() => setActieStatus(a.id, 'open', activeMeetingId)}><RotateCcw className="size-3.5" strokeWidth={2} />Heropenen</button>
          )}
          {!a.agendapuntId && (
            <button className={smartBtn} title="Maak er een bespreekpunt van voor het volgende overleg" onClick={() => { const p = addAgendapunt({ title: a.title, categoryId: a.categoryId, toelichting: `Voortgekomen uit actie${a.door ? ` van ${a.door}` : ''}.`, ingebrachtDoor: a.door }); updateActie(a.id, { agendapuntId: p.id }) }}>
              <CalendarPlus className="size-3.5 text-rose" strokeWidth={2} />Op de agenda zetten
            </button>
          )}
          <ConvertToBesluit onConfirm={() => {
            const b = convertActieToBesluit(a.id, activeMeetingId)
            if (!b) return
            flash(b.id)
            openDetail({ kind: 'besluit', id: b.id })
          }} />
        </ActionRow>
        <Footer created={a.createdAt} onDelete={() => { deleteActie(a.id); onClose() }} />
      </motion.div>
    </>
  )
}

/** Tweestaps: eerste klik vraagt, tweede klik zet de actie om naar een besluit. */
function ConvertToBesluit({ onConfirm }: { onConfirm: () => void }) {
  const [armed, setArmed] = useState(false)
  useEffect(() => {
    if (!armed) return
    const t = setTimeout(() => setArmed(false), 4000)
    return () => clearTimeout(t)
  }, [armed])
  return (
    <button
      className={`${smartBtn} ${armed ? 'border-plum bg-plum text-blush hover:border-plum-deep hover:bg-plum-deep' : ''}`}
      title="De actie verdwijnt en komt als besluit in de lijst, met dezelfde titel, categorie, toelichting en opmerkingen"
      onClick={() => (armed ? onConfirm() : setArmed(true))}
      onBlur={() => setArmed(false)}
    >
      <Gavel className={`size-3.5 ${armed ? 'text-blush' : 'text-plum'}`} strokeWidth={2} />
      {armed ? 'Zeker? Omzetten' : 'Omzetten naar besluit'}
    </button>
  )
}

/* ── Besluit ───────────────────────────────────────────────────── */

function BesluitSheet({ b, onClose }: { b: Besluit; onClose: () => void }) {
  const { categories, updateBesluit, deleteBesluit, addActie } = useStore()
  return (
    <>
      <SheetHead tag="Besluit" tone="plum" categoryId={b.categoryId} onClose={onClose}>
        <Title value={b.title} onSave={(t) => updateBesluit(b.id, { title: t })} />
        <p className="mt-1 text-xs font-semibold text-plum">Besloten op {formatLong(b.date)}</p>
      </SheetHead>
      <motion.div variants={stagger} initial="initial" animate="animate" className="lane-scroll min-h-0 flex-1 overflow-y-auto px-6 pb-6">
        <div className="mt-2">
          <Spec label="Datum"><DateField variant="quiet" align="end" value={b.date} onChange={(v) => v && updateBesluit(b.id, { date: v })} clearable={false} format="long" /></Spec>
          <Spec label="Categorie"><SelectField variant="quiet" align="end" value={b.categoryId} options={categories.filter((c) => !c.fixed).map((c) => ({ id: c.id, label: c.name }))} onChange={(id) => updateBesluit(b.id, { categoryId: id })} /></Spec>
        </div>
        <Section title="Onderbouwing">
          <textarea key={`t-${b.id}`} defaultValue={b.toelichting ?? ''} placeholder="Waarom is dit besloten, wat betekent het?" onBlur={(e) => updateBesluit(b.id, { toelichting: e.target.value || undefined })} className="min-h-20 w-full resize-none rounded-xl bg-ground px-3.5 py-2.5 text-sm leading-relaxed text-ink placeholder:text-ink-faint focus:outline-none focus:ring-[3px] focus:ring-plum/15" />
        </Section>
        <Herkomst meetingId={b.meetingId} agendapuntId={b.agendapuntId} />
        <ActionRow>
          <button className={smartBtn} title="Maak een actie om dit besluit uit te voeren" onClick={() => addActie({ title: `Uitvoeren: ${b.title}`, categoryId: b.categoryId, agendapuntId: b.agendapuntId, meetingId: b.meetingId, toelichting: `Volgt uit besluit van ${formatShort(b.date)}.` })}>
            <ListPlus className="size-3.5 text-rose" strokeWidth={2} />Actie hiervan maken
          </button>
        </ActionRow>
        <Footer created={b.date} onDelete={() => { deleteBesluit(b.id); onClose() }} />
      </motion.div>
    </>
  )
}
