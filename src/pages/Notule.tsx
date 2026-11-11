import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronLeft, Copy, Download, Gavel, ListTodo, Loader2, MessageSquare, Pencil, Plus, Sparkles } from 'lucide-react'
import { useStore } from '../data/store'
import type { Actie, Besluit, Meeting, MeetingItem, MeetingSection } from '../types'
import { actieUpdates, actielijstOp, opmerkingenIn, type ActieUpdate } from '../lib/notule'
import { ConfirmDelete, STATUS_META, StatusDot, StatusPill, btnGhost, btnSecondary, EASE } from '../components/ui'
import { QuickForm } from '../components/lanes/QuickForm'
import { DateField } from '../components/fields'
import { capitalize, formatLong, formatShort, formatTime } from '../lib/format'
import { BrandMark } from '../components/Brand'
import { APP } from '../config'

export default function Notule() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const { db, meeting, updateMeeting, updateSection, updateItem, setItemOutcomeAfter, categoryColor } = useStore()
  const m = meeting(id)
  const [copied, setCopied] = useState(false)
  const [busy, setBusy] = useState(false)
  const fresh = params.get('net') === '1'

  const duration = useMemo(() => (m?.endedAt ? Math.max(1, Math.round((new Date(m.endedAt).getTime() - new Date(m.startedAt).getTime()) / 60000)) : null), [m])
  useEffect(() => { if (copied) { const t = setTimeout(() => setCopied(false), 2000); return () => clearTimeout(t) } }, [copied])

  if (!m) return <Navigate to="/" replace />
  if (m.status !== 'afgerond') return <Navigate to="/" replace />

  const acties = db.acties.filter((a) => a.meetingId === m.id)
  const besluiten = db.besluiten.filter((b) => b.meetingId === m.id)
  // Lopende acties die tijdens dit overleg een opmerking of statuswijziging kregen
  const updates = actieUpdates(db.acties, m)
  // Stand van alle acties die liepen ten tijde van dit overleg
  const actielijst = actielijstOp(db.acties, m, db.categories.map((c) => c.id))
  const usedA = new Set<string>()
  const usedB = new Set<string>()
  const usedU = new Set<string>()

  const sections = m.sections.map((s) => {
    const fixed = s.categoryId === 'c-opening' || s.categoryId === 'c-rondvraag'
    const items = s.items.map((it) => {
      const a = acties.filter((x) => x.agendapuntId === it.agendapuntId)
      const b = besluiten.filter((x) => x.agendapuntId === it.agendapuntId)
      a.forEach((x) => usedA.add(x.id)); b.forEach((x) => usedB.add(x.id))
      return { it, a, b }
    })
    const looseA = acties.filter((x) => !x.agendapuntId && x.categoryId === s.categoryId)
    const looseB = besluiten.filter((x) => !x.agendapuntId && x.categoryId === s.categoryId)
    looseA.forEach((x) => usedA.add(x.id)); looseB.forEach((x) => usedB.add(x.id))
    const upd = updates.filter((u) => u.a.categoryId === s.categoryId)
    upd.forEach((u) => usedU.add(u.a.id))
    return { s, fixed, items, looseA, looseB, updates: upd }
  })
  // Lege categorieën verbergen, vaste onderdelen altijd tonen (ook om achteraf in te vullen)
  const visible = sections.filter(({ fixed, items, looseA, looseB, updates }) => fixed || items.length || looseA.length || looseB.length || updates.length)
  const restA = acties.filter((x) => !usedA.has(x.id))
  const restB = besluiten.filter((x) => !usedB.has(x.id))
  const restU = updates.filter((u) => !usedU.has(u.a.id))

  const copyText = async () => {
    const L: string[] = [`NOTULE — ${m.title} · ${capitalize(formatLong(m.date))}${duration ? ` · ${duration} min` : ''}`, '']
    const actieLine = (a: Actie) => `   ACTIE: ${a.title}${a.door ? ` — ${a.door}` : ''}${a.deadline ? `, deadline ${formatShort(a.deadline)}` : ''} (${STATUS_META[a.status].label.toLowerCase()})`
    const updLines = (list: ActieUpdate[]) => list.forEach(({ a, opm }) => {
      L.push(`   BIJGEWERKT: ${a.title}${a.door ? ` — ${a.door}` : ''} (${STATUS_META[a.status].label.toLowerCase()})`)
      opm.forEach((o) => L.push(`     – ${o.text}`))
    })
    visible.forEach(({ s, fixed, items, looseA, looseB, updates }, i) => {
      L.push(`${i + 1}. ${s.title}`)
      if (fixed && s.notes.trim()) L.push(s.notes.trim())
      items.forEach(({ it, a, b }) => {
        L.push(`   • ${it.title}${it.status === 'besproken' ? (it.outcome === 'afgehandeld' ? ' [afgehandeld]' : ' [blijft op de agenda]') : ' [niet besproken]'}`)
        if (it.notes.trim()) L.push(`     ${it.notes.trim()}`)
        b.forEach((x) => L.push(`     BESLUIT: ${x.title}${x.toelichting ? ` — ${x.toelichting}` : ''}`))
        a.forEach((x) => { L.push('  ' + actieLine(x)); opmerkingenIn(x, m).forEach((o) => L.push(`       – ${o.text}`)) })
      })
      looseB.forEach((x) => L.push(`   BESLUIT: ${x.title}`))
      looseA.forEach((x) => { L.push(actieLine(x)); opmerkingenIn(x, m).forEach((o) => L.push(`     – ${o.text}`)) })
      updLines(updates)
      L.push('')
    })
    if (restA.length || restB.length || restU.length) {
      L.push('Overig uit dit overleg')
      restB.forEach((x) => L.push(`   BESLUIT: ${x.title}`))
      restA.forEach((x) => L.push(actieLine(x)))
      updLines(restU)
    }
    if (actielijst.length) {
      L.push('', 'ACTIELIJST (stand van zaken)')
      actielijst.forEach((a) => L.push(`   [${STATUS_META[a.status].label}${a.status === 'afgerond' && a.completedAt && a.completedAt > m.date ? ` op ${formatShort(a.completedAt)}` : ''}] ${a.title}${a.door ? ` — ${a.door}` : ''}${a.deadline ? `, deadline ${formatShort(a.deadline)}` : ''}`))
    }
    await navigator.clipboard.writeText(L.join('\n'))
    setCopied(true)
  }

  return (
    <div className="min-h-dvh">
      <div className="mx-auto max-w-3xl px-6 py-8 max-md:px-4">
        <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link to="/" className={`${btnGhost} -ml-3`}><ChevronLeft className="size-4" />Naar de tafel</Link>
          <div className="flex items-center gap-2">
            <span className="mr-2 inline-flex items-center gap-1.5 text-xs font-semibold text-ink-faint max-md:hidden"><Pencil className="size-3.5" />Klik op tekst om te bewerken</span>
            <button className={btnSecondary} onClick={copyText}>{copied ? <Check className="size-4 text-rose" strokeWidth={2.6} /> : <Copy className="size-4" />}{copied ? 'Gekopieerd' : 'Kopieer tekst'}</button>
            <button className={btnSecondary} disabled={busy} onClick={async () => { setBusy(true); try { const [{ downloadNotulePdf }, { logoPngDataUrl }] = await Promise.all([import('../lib/notulePdf'), import('../components/Brand')]); const logo = await logoPngDataUrl(); await downloadNotulePdf({ logo, meeting: m, duration, acties, besluiten, sections: visible, restA, restB, restU, actielijst, categoryName: (id: string) => db.categories.find((c) => c.id === id)?.name ?? '' }) } finally { setBusy(false) } }}>
              {busy ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}{busy ? 'PDF maken…' : 'Download PDF'}
            </button>
          </div>
        </div>

        {fresh && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }} className="no-print mb-6 flex items-center gap-3 rounded-2xl bg-ink px-5 py-4 text-blush shadow-float">
            <Sparkles className="size-5 shrink-0 text-rose" />
            <p className="text-sm font-semibold">Vergadering afgerond. {acties.length} {acties.length === 1 ? 'actie' : 'acties'} en {besluiten.length} {besluiten.length === 1 ? 'besluit staat' : 'besluiten staan'} op de lijst. Alles hieronder is nog aan te passen.</p>
          </motion.div>
        )}

        <article className="print-sheet rounded-3xl bg-surface px-12 py-12 shadow-lift max-md:px-6 max-md:py-8">
          <header className="relative border-b-2 border-ink pb-6">
            <BrandMark className="absolute top-0 right-0 size-14 max-md:size-11" />
            <p className="text-sm font-bold text-rose-deep">Notule</p>
            <Editable value={m.title} onSave={(t) => updateMeeting(m.id, { title: t })} className="mt-1 text-4xl font-bold tracking-tight" />
            <p className="mt-2 flex flex-wrap items-center gap-x-2 text-ink-soft">
              <span className="no-print"><DateField variant="chip" value={m.date} onChange={(v) => v && updateMeeting(m.id, { date: v })} format="long" clearable={false} quickPicks={false} icon={false} /></span>
              <span className="hidden print:inline">{capitalize(formatLong(m.date))}</span>
              {m.endedAt && <span>· {formatTime(m.startedAt)}–{formatTime(m.endedAt)} uur ({duration} min)</span>}
            </p>
            <p className="mt-3 flex flex-wrap gap-x-4 text-sm font-semibold text-ink-soft">
              <span className="inline-flex items-center gap-1.5"><ListTodo className="size-4 text-rose" />{acties.length} {acties.length === 1 ? 'actie' : 'acties'}</span>
              <span className="inline-flex items-center gap-1.5"><Gavel className="size-4 text-plum" />{besluiten.length} {besluiten.length === 1 ? 'besluit' : 'besluiten'}</span>
              {updates.length > 0 && <span className="inline-flex items-center gap-1.5"><MessageSquare className="size-4 text-ink-faint" />{updates.length} {updates.length === 1 ? 'lopende actie bijgewerkt' : 'lopende acties bijgewerkt'}</span>}
            </p>
          </header>

          {visible.map(({ s, fixed, items, looseA, looseB, updates }, i) => (
            <section key={s.id} className="border-b border-line py-7 last:border-b-0">
              <h2 className="flex items-baseline gap-3 text-xl font-bold tracking-tight">
                <span className="text-ink-faint">{i + 1}.</span>
                <span className="size-2 shrink-0 self-center rounded-full" style={{ background: categoryColor(s.categoryId) }} />
                {s.title}
              </h2>
              {fixed && (
                <Editable value={s.notes} multiline placeholder="Nog niets genoteerd — klik om toe te voegen…" onSave={(t) => updateSection(m.id, s.id, { notes: t })} className="mt-3 text-[1rem] leading-relaxed" />
              )}
              {items.map(({ it, a, b }) => (
                <ItemBlock key={it.id} m={m} section={s} item={it} a={a} b={b}
                  onNotes={(t) => updateItem(m.id, s.id, it.id, { notes: t })}
                  onOutcome={(o) => setItemOutcomeAfter(m.id, s.id, it.id, o)} />
              ))}
              <Rolled a={looseA} b={looseB} m={m} />
              <Updated list={updates} m={m} />
              {(fixed || items.length === 0) && <AddRolled meetingId={m.id} categoryId={s.categoryId} />}
            </section>
          ))}

          {(restA.length > 0 || restB.length > 0 || restU.length > 0) && (
            <section className="py-7">
              <h2 className="text-xl font-bold tracking-tight">Overig uit dit overleg</h2>
              <Rolled a={restA} b={restB} m={m} />
              <Updated list={restU} m={m} />
            </section>
          )}
          {actielijst.length > 0 && <Actielijst list={actielijst} m={m} />}
          <footer className="pt-6 text-xs text-ink-faint">Automatisch opgesteld tijdens het overleg · {APP.name}</footer>
        </article>
      </div>
    </div>
  )
}

/* ── Bewerkbare tekst: oogt als tekst, gedraagt zich als veld ──── */

function Editable({ value, onSave, className = '', placeholder, multiline }: { value: string; onSave: (t: string) => void; className?: string; placeholder?: string; multiline?: boolean }) {
  return (
    <textarea
      key={value}
      defaultValue={value}
      rows={1}
      placeholder={placeholder}
      onBlur={(e) => {
        const t = e.target.value.trim()
        if (t !== value.trim() && (t || multiline)) onSave(t)
      }}
      onKeyDown={(e) => { if (!multiline && e.key === 'Enter') { e.preventDefault(); (e.target as HTMLTextAreaElement).blur() } }}
      className={`-mx-1.5 block w-[calc(100%+0.75rem)] resize-none rounded-md bg-transparent px-1.5 text-ink transition-colors duration-150 placeholder:text-ink-faint hover:bg-ground focus:bg-ground focus:outline-none print:hover:bg-transparent ${multiline ? 'whitespace-pre-line' : ''} ${className}`}
    />
  )
}

type OutcomeChoice = 'niet_besproken' | 'afgehandeld' | 'blijft_staan'

function ItemBlock({ section, item: it, a, b, onNotes, onOutcome, m }: { m: Meeting; section: MeetingSection; item: MeetingItem; a: Actie[]; b: Besluit[]; onNotes: (t: string) => void; onOutcome: (o: OutcomeChoice) => void }) {
  const current: OutcomeChoice = it.status !== 'besproken' ? 'niet_besproken' : it.outcome
  const choices: { id: OutcomeChoice; label: string; cls: string }[] = [
    { id: 'afgehandeld', label: 'Afgehandeld', cls: 'bg-ok-soft text-ok' },
    { id: 'blijft_staan', label: 'Blijft op de agenda', cls: 'bg-rose-soft text-rose-deep' },
    { id: 'niet_besproken', label: 'Niet besproken', cls: 'bg-ground-deep text-ink-faint' },
  ]
  const [pick, setPick] = useState(false)
  const cur = choices.find((c) => c.id === current)!
  return (
    <div className="mt-5">
      <h3 className="flex flex-wrap items-center gap-2 text-[1rem] font-bold">
        {it.title}
        <span className="relative">
          <button onClick={() => setPick((v) => !v)} className={`cursor-pointer rounded-md px-1.5 py-px text-[0.6875rem] font-semibold transition-transform hover:scale-105 ${cur.cls}`} title="Uitkomst aanpassen">
            {cur.label}
          </button>
          <AnimatePresence>
            {pick && (
              <motion.span initial={{ opacity: 0, y: -4, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4, scale: 0.98 }} transition={{ duration: 0.14, ease: EASE }} className="no-print absolute top-full left-0 z-10 mt-1 flex flex-col gap-1 rounded-xl border border-line bg-surface p-1.5 shadow-float">
                {choices.filter((c) => c.id !== current).map((c) => (
                  <button key={c.id} onClick={() => { onOutcome(c.id); setPick(false) }} className={`cursor-pointer rounded-md px-2 py-1 text-left text-[0.6875rem] font-semibold whitespace-nowrap ${c.cls}`}>{c.label}</button>
                ))}
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      </h3>
      <Editable value={it.notes} multiline placeholder="Geen aantekeningen — klik om toe te voegen…" onSave={onNotes} className="mt-1.5 text-[1rem] leading-relaxed" />
      <Rolled a={a} b={b} m={m} />
      <AddRolled meetingId={m.id} categoryId={section.categoryId} agendapuntId={it.agendapuntId} compact />
    </div>
  )
}

/* ── Eruit gerolde acties en besluiten, bewerkbaar ─────────────── */

function Rolled({ a, b, m }: { a: Actie[]; b: Besluit[]; m: Meeting }) {
  const { updateActie, setActieStatus, deleteActie, updateBesluit, deleteBesluit } = useStore()
  if (a.length === 0 && b.length === 0) return null
  return (
    <div className="mt-3 space-y-2">
      {b.map((x) => (
        <div key={x.id} className="group relative flex gap-3 rounded-xl bg-plum-soft/60 px-4 py-3">
          <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-md bg-plum text-blush"><Gavel className="size-3" strokeWidth={2.6} /></span>
          <div className="min-w-0 flex-1">
            <p className="text-[0.7188rem] font-semibold text-plum">Besluit</p>
            <Editable value={x.title} onSave={(t) => updateBesluit(x.id, { title: t })} className="font-semibold" />
            <Editable value={x.toelichting ?? ''} multiline placeholder="Onderbouwing toevoegen…" onSave={(t) => updateBesluit(x.id, { toelichting: t || undefined })} className="mt-0.5 text-sm text-ink-soft" />
          </div>
          <span className="no-print absolute top-2 right-2 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100"><ConfirmDelete compact onConfirm={() => deleteBesluit(x.id)} /></span>
        </div>
      ))}
      {a.map((x) => (
        <div key={x.id} className="group relative flex gap-3 rounded-xl bg-rose-wash px-4 py-3">
          <span className="mt-0.5"><StatusDot status={x.status} onCycle={(s) => setActieStatus(x.id, s)} /></span>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 text-[0.7188rem] font-semibold text-rose-deep">Actie <StatusPill status={x.status} size="sm" /></p>
            <Editable value={x.title} onSave={(t) => updateActie(x.id, { title: t })} className="font-semibold" />
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-faint">
              <span className="inline-flex items-center gap-1">Door
                <input key={`d-${x.id}-${x.door ?? ''}`} defaultValue={x.door ?? ''} placeholder="wie?" onBlur={(e) => updateActie(x.id, { door: e.target.value.trim() || undefined })} className="w-28 rounded-md bg-transparent px-1 font-semibold text-ink-soft transition-colors hover:bg-ground focus:bg-ground focus:outline-none" />
              </span>
              <span className="no-print inline-flex items-center gap-1"><DateField variant="chip" value={x.deadline} onChange={(v) => updateActie(x.id, { deadline: v })} placeholder="deadline" /></span>
              {x.deadline && <span className="hidden print:inline">deadline {formatShort(x.deadline)}</span>}
            </div>
            <OpmList a={x} m={m} />
          </div>
          <span className="no-print absolute top-2 right-2 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100"><ConfirmDelete compact onConfirm={() => deleteActie(x.id)} /></span>
        </div>
      ))}
    </div>
  )
}

/* ── Actielijst: stand van alle acties die liepen ten tijde van dit overleg ─ */

function Actielijst({ list, m }: { list: Actie[]; m: Meeting }) {
  const { setActieStatus, categoryColor, category } = useStore()
  const tellingen = (['open', 'in_uitvoering', 'afgerond'] as const).map((s) => ({ s, n: list.filter((a) => a.status === s).length })).filter((t) => t.n > 0)
  return (
    <section className="border-t border-line py-7">
      <h2 className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xl font-bold tracking-tight">
        Actielijst
        <span className="text-sm font-semibold text-ink-faint">{tellingen.map((t) => `${t.n} ${STATUS_META[t.s].label.toLowerCase()}`).join(' · ')}</span>
      </h2>
      <p className="mt-1 text-xs text-ink-faint">Alle acties die liepen ten tijde van dit overleg, met hun huidige status.</p>
      <ul className="mt-4 divide-y divide-line overflow-hidden rounded-xl border border-line">
        {list.map((a) => {
          const laterAf = a.status === 'afgerond' && a.completedAt && a.completedAt > m.date
          return (
            <li key={a.id} className="flex items-start gap-3 px-4 py-2.5">
              <span className="mt-0.5 no-print"><StatusDot status={a.status} size="size-5" onCycle={(s) => setActieStatus(a.id, s)} /></span>
              <div className="min-w-0 flex-1">
                <p className={`text-[0.9375rem] leading-snug font-semibold ${a.status === 'afgerond' ? 'text-ink-faint' : 'text-ink'}`}>{a.title}</p>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-ink-faint">
                  <span className="inline-flex items-center gap-1.5"><span className="size-1.5 rounded-full" style={{ background: categoryColor(a.categoryId) }} />{category(a.categoryId)?.name}</span>
                  {a.door && <span>· {a.door}</span>}
                  {a.deadline && <span>· deadline {formatShort(a.deadline)}</span>}
                </p>
              </div>
              <span className="flex shrink-0 flex-col items-end gap-0.5">
                <StatusPill status={a.status} size="sm" />
                {laterAf && <span className="text-[0.6875rem] text-ink-faint">op {formatShort(a.completedAt!)}</span>}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/* ── Opmerkingen die tijdens dit overleg bij een actie zijn gezet ─ */

function OpmList({ a, m }: { a: Actie; m: Meeting }) {
  const { updateOpmerking, deleteOpmerking } = useStore()
  const list = opmerkingenIn(a, m)
  if (list.length === 0) return null
  return (
    <ul className="mt-2 space-y-1 border-l-2 border-rose/30 pl-3">
      {list.map((o) => (
        <li key={o.id} className="group/opm relative pr-6">
          <Editable value={o.text} multiline onSave={(t) => { if (t) updateOpmerking(a.id, o.id, { text: t }) }} className="text-[0.875rem] leading-snug text-ink-soft" />
          <span className="no-print absolute top-0 right-0 opacity-0 transition-opacity group-hover/opm:opacity-100 focus-within:opacity-100"><ConfirmDelete compact onConfirm={() => deleteOpmerking(a.id, o.id)} /></span>
        </li>
      ))}
    </ul>
  )
}

/* ── Lopende acties die in dit overleg zijn bijgewerkt ────────── */

function Updated({ list, m }: { list: ActieUpdate[]; m: Meeting }) {
  const { setActieStatus } = useStore()
  if (list.length === 0) return null
  return (
    <div className="mt-3 rounded-xl bg-ground px-4 py-3">
      <p className="flex items-center gap-1.5 text-[0.7188rem] font-semibold text-ink-faint"><MessageSquare className="size-3" strokeWidth={2.4} />Lopende acties · bijgewerkt in dit overleg</p>
      <ul className="mt-2.5 space-y-3">
        {list.map(({ a }) => (
          <li key={a.id} className="flex gap-3">
            <span className="mt-0.5"><StatusDot status={a.status} onCycle={(s) => setActieStatus(a.id, s, m.id)} /></span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{a.title}</p>
              <p className="mt-0.5 text-xs text-ink-faint">
                {[a.door && `Door ${a.door}`, a.deadline && `deadline ${formatShort(a.deadline)}`, STATUS_META[a.status].label].filter(Boolean).join(' · ')}
              </p>
              <OpmList a={a} m={m} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}


/* ── Achteraf toevoegen ────────────────────────────────────────── */

function AddRolled({ meetingId, categoryId, agendapuntId, compact }: { meetingId: string; categoryId: string; agendapuntId?: string; compact?: boolean }) {
  const { addActie, addBesluit } = useStore()
  const [mode, setMode] = useState<null | 'actie' | 'besluit'>(null)
  return (
    <div className={`no-print ${compact ? 'mt-1.5' : 'mt-3'}`}>
      <AnimatePresence initial={false} mode="wait">
        {mode === 'actie' && (
          <QuickForm key="a" label="Actie toevoegen" placeholder="Wat moet er gebeuren?" extraPlaceholder="Door" withDate withNote submitLabel="Toevoegen" onCancel={() => setMode(null)}
            onSubmit={(v) => { addActie({ title: v.title, categoryId, agendapuntId, meetingId, door: v.extra || undefined, deadline: v.date || undefined, toelichting: v.note || undefined }); setMode(null) }} />
        )}
        {mode === 'besluit' && (
          <QuickForm key="b" tone="plum" label="Besluit toevoegen" placeholder="Wat is besloten?" extraPlaceholder="Onderbouwing (optioneel)" submitLabel="Toevoegen" onCancel={() => setMode(null)}
            onSubmit={(v) => { addBesluit({ title: v.title, categoryId, agendapuntId, meetingId, toelichting: v.extra || undefined }); setMode(null) }} />
        )}
      </AnimatePresence>
      {mode === null && (
        <div className="flex gap-1 opacity-60 transition-opacity hover:opacity-100">
          <button onClick={() => setMode('actie')} className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-[0.6875rem] font-semibold text-rose-deep hover:bg-rose-wash"><Plus className="size-3" strokeWidth={2.6} />Actie</button>
          <button onClick={() => setMode('besluit')} className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-[0.6875rem] font-semibold text-plum hover:bg-plum-soft"><Plus className="size-3" strokeWidth={2.6} />Besluit</button>
        </div>
      )}
    </div>
  )
}
