import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type {
  Actie,
  ActieStatus,
  Agendapunt,
  Besluit,
  Category,
  DB,
  ItemOutcome,
  Meeting,
  MeetingItem,
  MeetingSection,
  Opmerking,
} from '../types'
import { emptyDB, seedDB } from './seed'
import { APP } from '../config'
import { todayISO, uid } from '../lib/format'
import { loadLocalSync, persistence, saveLocalSync } from './persistence'
import { cloudMode } from '../lib/supabase'

// Datalaag: alle mutaties lopen via deze interface zodat de UI niets weet van
// waar de data leeft. Opslag zit in ./persistence (localStorage of Supabase).

function plusDays(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return d.toISOString().slice(0, 10)
}

function load(): DB {
  const cached = loadLocalSync()
  if (cached) return cached
  // Met een gedeelde database komt de stand uit Supabase; nooit met demodata beginnen.
  return cloudMode ? emptyDB() : seedDB()
}

/** Supabase-fouten zijn gewone objecten met .message, geen Error-instanties. */
function errMsg(e: unknown): string {
  if (e instanceof Error) return e.message
  if (e && typeof e === 'object' && 'message' in e) return String((e as { message: unknown }).message)
  return String(e)
}

export interface CloudStatus {
  enabled: boolean
  /** Gegevens uit de database binnen (in cloudmodus). */
  ready: boolean
  /** Laatste opslagfout, leeg als alles goed ging. */
  error?: string
  /** Er staat nog een schrijfactie open. */
  saving: boolean
}

/** Eén stap in de vergadering: een vast onderdeel, of één agendapunt binnen een categorie. */
export interface Step {
  sectionId: string
  itemId?: string
}

export function buildSteps(m: Meeting): Step[] {
  const steps: Step[] = []
  for (const s of m.sections) {
    if (s.items.length === 0) {
      // vaste onderdelen altijd; lege categorieën overslaan
      const isFixed = s.categoryId === 'c-opening' || s.categoryId === 'c-rondvraag'
      if (isFixed) steps.push({ sectionId: s.id })
    } else {
      for (const it of s.items) steps.push({ sectionId: s.id, itemId: it.id })
    }
  }
  return steps
}

interface StoreAPI {
  db: DB
  cloud: CloudStatus
  categories: Category[]
  category: (id: string | undefined) => Category | undefined
  /** Tint van een categorie; valt terug op warm grijs. */
  categoryColor: (id: string | undefined) => string
  agendapunt: (id: string | undefined) => Agendapunt | undefined
  actie: (id: string | undefined) => Actie | undefined
  besluit: (id: string | undefined) => Besluit | undefined
  meeting: (id: string | undefined) => Meeting | undefined
  activeMeeting: () => Meeting | undefined

  setNextMeetingDate: (date: string | undefined) => void
  /** Nieuwe volgorde van de losse categorieën; vaste onderdelen blijven aan de uiteinden. */
  reorderCategories: (ids: string[]) => void

  addAgendapunt: (p: { title: string; categoryId: string; toelichting?: string; ingebrachtDoor?: string }) => Agendapunt
  updateAgendapunt: (id: string, patch: Partial<Agendapunt>) => void
  deleteAgendapunt: (id: string) => void

  addActie: (a: Partial<Actie> & { title: string; categoryId: string }) => Actie
  updateActie: (id: string, patch: Partial<Actie>) => void
  setActieStatus: (id: string, status: ActieStatus, meetingId?: string) => void
  addOpmerking: (actieId: string, text: string, meetingId?: string) => void
  updateOpmerking: (actieId: string, opmerkingId: string, patch: Partial<Opmerking>) => void
  deleteOpmerking: (actieId: string, opmerkingId: string) => void
  deleteActie: (id: string) => void

  addBesluit: (b: Partial<Besluit> & { title: string; categoryId: string }) => Besluit
  /** Actie wordt besluit: zelfde titel, categorie en herkomst; toelichting + opmerkingen gaan mee; de actie verdwijnt. */
  convertActieToBesluit: (actieId: string, meetingId?: string) => Besluit | undefined
  updateBesluit: (id: string, patch: Partial<Besluit>) => void
  deleteBesluit: (id: string) => void

  startMeeting: () => Meeting
  updateMeeting: (id: string, patch: Partial<Pick<Meeting, 'title' | 'date'>>) => void
  setStep: (meetingId: string, stepIndex: number) => void
  /** Uitkomst achteraf wijzigen (notule); houdt de agenda in sync. */
  setItemOutcomeAfter: (meetingId: string, sectionId: string, itemId: string, outcome: 'niet_besproken' | ItemOutcome) => void
  updateSection: (meetingId: string, sectionId: string, patch: Partial<MeetingSection>) => void
  updateItem: (meetingId: string, sectionId: string, itemId: string, patch: Partial<MeetingItem>) => void
  addItemToSection: (meetingId: string, sectionId: string, title: string, toelichting?: string) => void
  endMeeting: (meetingId: string) => void
  /** Afbreken zonder notule: vergadering verdwijnt, vastgelegde acties/besluiten blijven op de lijst. */
  cancelMeeting: (meetingId: string) => void
  /** Notule verwijderen: acties/besluiten blijven op de lijst, alleen de koppeling verdwijnt. */
  deleteMeeting: (id: string) => void

  resetDemo: () => void
}

const StoreContext = createContext<StoreAPI | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DB>(load)
  const [ready, setReady] = useState(!cloudMode)
  const [error, setError] = useState<string | undefined>()
  const [saving, setSaving] = useState(false)
  // Laatst weggeschreven stand: het verschil hiermee gaat naar de database.
  const lastSaved = useRef<DB | null>(null)
  const lastSaveAt = useRef(0)
  const dbRef = useRef(db)
  dbRef.current = db

  // Cloud: eerst laden. Lege database → de lokale (of seed-)data wordt de startstand.
  useEffect(() => {
    if (!cloudMode) return
    let alive = true
    persistence.load()
      .then(async (remote) => {
        if (!alive) return
        if (remote) {
          lastSaved.current = remote
          setDb(remote)
        } else {
          // Nieuwe, lege database: schoon beginnen met alleen de agenda-indeling (geen demodata)
          const start = emptyDB()
          await persistence.save(null, start)
          lastSaved.current = start
          setDb(start)
        }
        setReady(true)
      })
      .catch((e: unknown) => { if (alive) setError(errMsg(e)) })
    return () => { alive = false }
  }, [])

  // Elke wijziging wegschrijven: lokaal altijd (cache), in cloudmodus ook als verschil naar Supabase.
  useEffect(() => {
    saveLocalSync(db)
    if (!cloudMode || !ready) return
    const prev = lastSaved.current
    if (prev === db) return
    lastSaved.current = db
    lastSaveAt.current = Date.now()
    setSaving(true)
    persistence.save(prev, db)
      .then(() => setError(undefined))
      .catch((e: unknown) => setError(errMsg(e)))
      .finally(() => setSaving(false))
  }, [db, ready])

  // Wijzigingen van collega's: even wachten tot het rustig is, dan opnieuw laden.
  useEffect(() => {
    if (!cloudMode || !ready || !persistence.subscribe) return
    let timer: ReturnType<typeof setTimeout> | undefined
    const unsubscribe = persistence.subscribe(() => {
      if (timer) clearTimeout(timer)
      timer = setTimeout(async () => {
        if (Date.now() - lastSaveAt.current < 2500) return // eigen schrijfactie
        try {
          const fresh = await persistence.load()
          if (fresh) { lastSaved.current = fresh; setDb(fresh) }
        } catch { /* volgende keer beter */ }
      }, 1200)
    })
    return () => { if (timer) clearTimeout(timer); unsubscribe() }
  }, [ready])

  const api = useMemo<StoreAPI>(() => {
    const patchMeeting = (id: string, fn: (m: Meeting) => Meeting) =>
      setDb((d) => ({ ...d, meetings: d.meetings.map((m) => (m.id === id ? fn(m) : m)) }))
    const patchActie = (id: string, fn: (a: Actie) => Actie) =>
      setDb((d) => ({ ...d, acties: d.acties.map((a) => (a.id === id ? fn(a) : a)) }))

    return {
      db,
      cloud: { enabled: cloudMode, ready, error, saving },
      categories: db.categories,
      category: (id) => db.categories.find((c) => c.id === id),
      categoryColor: (id) => db.categories.find((c) => c.id === id)?.color ?? '#6E6259',
      agendapunt: (id) => db.agendapunten.find((p) => p.id === id),
      actie: (id) => db.acties.find((a) => a.id === id),
      besluit: (id) => db.besluiten.find((b) => b.id === id),
      meeting: (id) => db.meetings.find((m) => m.id === id),
      activeMeeting: () => db.meetings.find((m) => m.status === 'actief'),

      setNextMeetingDate: (date) => setDb((d) => ({ ...d, nextMeetingDate: date })),
      reorderCategories: (ids) =>
        setDb((d) => {
          const byId = new Map(d.categories.map((c) => [c.id, c]))
          const loose = ids.map((id) => byId.get(id)).filter((c): c is Category => !!c && !c.fixed)
          const opening = d.categories.filter((c) => c.fixed === 'opening')
          const rondvraag = d.categories.filter((c) => c.fixed === 'rondvraag')
          return { ...d, categories: [...opening, ...loose, ...rondvraag] }
        }),

      addAgendapunt: (p) => {
        const item: Agendapunt = { ...p, id: uid(), createdAt: todayISO(), status: 'open' }
        setDb((d) => ({ ...d, agendapunten: [...d.agendapunten, item] }))
        return item
      },
      updateAgendapunt: (id, patch) =>
        setDb((d) => ({ ...d, agendapunten: d.agendapunten.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),
      deleteAgendapunt: (id) =>
        setDb((d) => ({
          ...d,
          agendapunten: d.agendapunten.filter((p) => p.id !== id),
          meetings: d.meetings.map((m) =>
            m.status === 'actief'
              ? { ...m, sections: m.sections.map((s) => ({ ...s, items: s.items.filter((i) => i.agendapuntId !== id) })) }
              : m,
          ),
        })),

      addActie: (a) => {
        const item: Actie = { status: 'open', opmerkingen: [], createdAt: todayISO(), ...a, id: uid() }
        setDb((d) => ({ ...d, acties: [item, ...d.acties] }))
        return item
      },
      updateActie: (id, patch) => patchActie(id, (a) => ({ ...a, ...patch })),
      setActieStatus: (id, status, meetingId) =>
        patchActie(id, (a) => ({
          ...a,
          status,
          completedAt: status === 'afgerond' ? todayISO() : undefined,
          opmerkingen:
            status === 'afgerond' && a.status !== 'afgerond'
              ? [...a.opmerkingen, { id: uid(), date: new Date().toISOString(), text: 'Afgerond.', meetingId }]
              : a.opmerkingen,
        })),
      addOpmerking: (actieId, text, meetingId) =>
        patchActie(actieId, (a) => ({
          ...a,
          opmerkingen: [...a.opmerkingen, { id: uid(), date: new Date().toISOString(), text, meetingId }],
        })),
      updateOpmerking: (actieId, opmerkingId, patch) =>
        patchActie(actieId, (a) => ({
          ...a,
          opmerkingen: a.opmerkingen.map((o) => (o.id === opmerkingId ? { ...o, ...patch } : o)),
        })),
      deleteOpmerking: (actieId, opmerkingId) =>
        patchActie(actieId, (a) => ({ ...a, opmerkingen: a.opmerkingen.filter((o) => o.id !== opmerkingId) })),
      deleteActie: (id) => setDb((d) => ({ ...d, acties: d.acties.filter((a) => a.id !== id) })),

      addBesluit: (b) => {
        const item: Besluit = { date: todayISO(), ...b, id: uid() }
        setDb((d) => ({ ...d, besluiten: [item, ...d.besluiten] }))
        return item
      },
      convertActieToBesluit: (actieId, meetingId) => {
        const a = db.acties.find((x) => x.id === actieId)
        if (!a) return undefined
        const fmt = (iso: string) => new Date(iso).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' })
        const notes = a.opmerkingen.filter((o) => o.text.trim() && o.text.trim() !== 'Afgerond.').map((o) => `${fmt(o.date)}: ${o.text.trim()}`)
        const toelichting = [a.toelichting?.trim(), notes.length ? notes.join('\n') : ''].filter(Boolean).join('\n\n') || undefined
        const b: Besluit = {
          id: uid(),
          title: a.title,
          categoryId: a.categoryId,
          agendapuntId: a.agendapuntId,
          // Omgezet tijdens een overleg = besloten in dát overleg; anders blijft de herkomst van de actie staan
          meetingId: meetingId ?? a.meetingId,
          date: todayISO(),
          toelichting,
        }
        setDb((d) => ({ ...d, acties: d.acties.filter((x) => x.id !== actieId), besluiten: [b, ...d.besluiten] }))
        return b
      },
      updateBesluit: (id, patch) =>
        setDb((d) => ({ ...d, besluiten: d.besluiten.map((b) => (b.id === id ? { ...b, ...patch } : b)) })),
      deleteBesluit: (id) => setDb((d) => ({ ...d, besluiten: d.besluiten.filter((b) => b.id !== id) })),

      // Vaste agenda + open punten → secties van dit overleg
      startMeeting: () => {
        const sections: MeetingSection[] = db.categories.map((c) => ({
          id: uid(),
          categoryId: c.id,
          title: c.name,
          notes: '',
          items: c.fixed
            ? []
            : db.agendapunten
                .filter((p) => p.status === 'open' && p.categoryId === c.id)
                .map((p) => ({
                  id: uid(),
                  agendapuntId: p.id,
                  title: p.title,
                  notes: '',
                  status: 'te_bespreken' as const,
                  outcome: 'blijft_staan' as const,
                })),
        }))
        const m: Meeting = {
          id: uid(),
          title: APP.meetingTitle,
          date: todayISO(),
          status: 'actief',
          startedAt: new Date().toISOString(),
          sections,
          stepIndex: 0,
        }
        setDb((d) => ({ ...d, meetings: [m, ...d.meetings], nextMeetingDate: undefined }))
        return m
      },
      updateMeeting: (id, patch) => patchMeeting(id, (m) => ({ ...m, ...patch })),
      setStep: (meetingId, stepIndex) => patchMeeting(meetingId, (m) => ({ ...m, stepIndex })),
      setItemOutcomeAfter: (meetingId, sectionId, itemId, outcome) =>
        setDb((d) => {
          const m = d.meetings.find((x) => x.id === meetingId)
          const item = m?.sections.find((s) => s.id === sectionId)?.items.find((i) => i.id === itemId)
          if (!m || !item) return d
          const patched: MeetingItem =
            outcome === 'niet_besproken'
              ? { ...item, status: 'te_bespreken', outcome: 'blijft_staan' }
              : { ...item, status: 'besproken', outcome }
          const afgehandeld = outcome === 'afgehandeld'
          return {
            ...d,
            meetings: d.meetings.map((x) =>
              x.id === meetingId
                ? { ...x, sections: x.sections.map((s) => (s.id === sectionId ? { ...s, items: s.items.map((i) => (i.id === itemId ? patched : i)) } : s)) }
                : x,
            ),
            agendapunten: d.agendapunten.map((p) =>
              p.id === item.agendapuntId
                ? afgehandeld
                  ? { ...p, status: 'afgehandeld', afgehandeldAt: todayISO(), afgehandeldIn: meetingId }
                  : { ...p, status: 'open', afgehandeldAt: undefined, afgehandeldIn: undefined }
                : p,
            ),
          }
        }),
      updateSection: (meetingId, sectionId, patch) =>
        patchMeeting(meetingId, (m) => ({
          ...m,
          sections: m.sections.map((s) => (s.id === sectionId ? { ...s, ...patch } : s)),
        })),
      updateItem: (meetingId, sectionId, itemId, patch) =>
        patchMeeting(meetingId, (m) => ({
          ...m,
          sections: m.sections.map((s) =>
            s.id === sectionId ? { ...s, items: s.items.map((i) => (i.id === itemId ? { ...i, ...patch } : i)) } : s,
          ),
        })),
      addItemToSection: (meetingId, sectionId, title, toelichting) => {
        setDb((d) => {
          const m = d.meetings.find((x) => x.id === meetingId)
          const s = m?.sections.find((x) => x.id === sectionId)
          if (!m || !s) return d
          const p: Agendapunt = { id: uid(), title, categoryId: s.categoryId, createdAt: todayISO(), status: 'open', toelichting }
          const item: MeetingItem = { id: uid(), agendapuntId: p.id, title, notes: '', status: 'te_bespreken', outcome: 'blijft_staan' }
          return {
            ...d,
            agendapunten: [...d.agendapunten, p],
            meetings: d.meetings.map((x) =>
              x.id === meetingId
                ? { ...x, sections: x.sections.map((y) => (y.id === sectionId ? { ...y, items: [...y.items, item] } : y)) }
                : x,
            ),
          }
        })
      },
      // Afronden: punten waar iets over is vastgelegd maar die niet expliciet zijn
      // afgevinkt tellen als besproken en blijven staan; expliciet "afgehandeld"
      // gaat van de agenda af.
      endMeeting: (meetingId) =>
        setDb((d) => {
          const m = d.meetings.find((x) => x.id === meetingId)
          if (!m) return d
          const hadOutput = (agendapuntId: string) =>
            d.acties.some((a) => a.meetingId === meetingId && a.agendapuntId === agendapuntId) ||
            d.besluiten.some((b) => b.meetingId === meetingId && b.agendapuntId === agendapuntId)
          const sections = m.sections.map((s) => ({
            ...s,
            items: s.items.map((i) =>
              i.status === 'te_bespreken' && (i.notes.trim() || hadOutput(i.agendapuntId))
                ? { ...i, status: 'besproken' as const, outcome: 'blijft_staan' as const }
                : i,
            ),
          }))
          const afgehandeld = new Set(
            sections.flatMap((s) => s.items.filter((i) => i.status === 'besproken' && i.outcome === 'afgehandeld').map((i) => i.agendapuntId)),
          )
          return {
            ...d,
            nextMeetingDate: d.nextMeetingDate ?? plusDays(28),
            meetings: d.meetings.map((x) =>
              x.id === meetingId ? { ...x, sections, status: 'afgerond', endedAt: new Date().toISOString() } : x,
            ),
            agendapunten: d.agendapunten.map((p) =>
              afgehandeld.has(p.id) ? { ...p, status: 'afgehandeld', afgehandeldAt: todayISO(), afgehandeldIn: meetingId } : p,
            ),
          }
        }),
      cancelMeeting: (meetingId) =>
        setDb((d) => ({
          ...d,
          meetings: d.meetings.filter((m) => m.id !== meetingId),
          acties: d.acties.map((a) => (a.meetingId === meetingId ? { ...a, meetingId: undefined } : a)),
          besluiten: d.besluiten.map((b) => (b.meetingId === meetingId ? { ...b, meetingId: undefined } : b)),
          nextMeetingDate: d.nextMeetingDate ?? todayISO(),
        })),
      deleteMeeting: (id) =>
        setDb((d) => ({
          ...d,
          meetings: d.meetings.filter((m) => m.id !== id),
          acties: d.acties.map((a) => (a.meetingId === id ? { ...a, meetingId: undefined } : a)),
          besluiten: d.besluiten.map((b) => (b.meetingId === id ? { ...b, meetingId: undefined } : b)),
        })),

      resetDemo: () => setDb(seedDB()),
    }
  }, [db, ready, error, saving])

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>
}

export function useStore(): StoreAPI {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore buiten StoreProvider gebruikt')
  return ctx
}
