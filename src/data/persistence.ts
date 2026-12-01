import type { Actie, Agendapunt, Besluit, Category, DB, Meeting } from '../types'
import { seedDB, DB_VERSION } from './seed'
import { supabase } from '../lib/supabase'
import { APP } from '../config'

/** Waar de data leeft. De store praat alleen hiermee. */
export interface Persistence {
  /** null = nog niets opgeslagen (lege database). */
  load: () => Promise<DB | null>
  /** Schrijf het verschil tussen prev en next weg. prev = null betekent: alles. */
  save: (prev: DB | null, next: DB) => Promise<void>
  /** Meld wijzigingen van anderen; geeft een opzegfunctie terug. */
  subscribe?: (onChange: () => void) => () => void
}

/* ── Lokaal (localStorage) ─────────────────────────────────────── */

export const STORAGE_KEY = APP.storageKey
// Alleen de oorspronkelijke MT-versie van Velserduin migreert uit de v5-cache;
// een andere vergadering met een eigen sleutel begint schoon.
const LEGACY_KEY = STORAGE_KEY === 'vergaderapp.velserduin.v6' ? 'vergaderapp.velserduin.v5' : null

export function loadLocalSync(): DB | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as DB
      if (parsed.version === DB_VERSION) return parsed
    }
    // Eerdere opzet zonder categoriekleuren: kleuren erbij, rest behouden
    const legacy = LEGACY_KEY ? localStorage.getItem(LEGACY_KEY) : null
    if (legacy) {
      const old = JSON.parse(legacy) as DB
      const fresh = seedDB()
      const colors = new Map(fresh.categories.map((c) => [c.id, c.color]))
      return {
        ...old,
        version: DB_VERSION,
        categories: old.categories.map((c, i) => ({ ...c, color: c.color ?? colors.get(c.id) ?? fresh.categories[i % fresh.categories.length].color })),
      }
    }
  } catch {
    // corrupt: opnieuw seeden
  }
  return null
}

export function saveLocalSync(db: DB) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(db)) } catch { /* opslag geblokkeerd */ }
}

export const localPersistence: Persistence = {
  load: async () => loadLocalSync(),
  save: async (_prev, next) => saveLocalSync(next),
}

/* ── Supabase: echte tabellen, verschil-synchronisatie ─────────── */

type Row = Record<string, unknown>
const u = <T,>(v: T | null | undefined): T | undefined => (v === null ? undefined : v)
const n = <T,>(v: T | undefined): T | null => (v === undefined ? null : v)

interface TableSpec<T extends { id: string }> {
  table: string
  toRow: (x: T, index: number) => Row
  fromRow: (r: Row) => T
  order?: string
}

const categoriesSpec: TableSpec<Category> = {
  table: 'categories',
  order: 'position',
  toRow: (c, i) => ({ id: c.id, name: c.name, color: c.color, fixed: n(c.fixed), position: i }),
  fromRow: (r) => ({ id: r.id as string, name: r.name as string, color: r.color as string, fixed: u(r.fixed as Category['fixed'] | null) }),
}
const agendapuntenSpec: TableSpec<Agendapunt> = {
  table: 'agendapunten',
  toRow: (p) => ({ id: p.id, title: p.title, category_id: p.categoryId, toelichting: n(p.toelichting), ingebracht_door: n(p.ingebrachtDoor), created_at: p.createdAt, status: p.status, afgehandeld_at: n(p.afgehandeldAt), afgehandeld_in: n(p.afgehandeldIn) }),
  fromRow: (r) => ({ id: r.id as string, title: r.title as string, categoryId: r.category_id as string, toelichting: u(r.toelichting as string | null), ingebrachtDoor: u(r.ingebracht_door as string | null), createdAt: r.created_at as string, status: r.status as Agendapunt['status'], afgehandeldAt: u(r.afgehandeld_at as string | null), afgehandeldIn: u(r.afgehandeld_in as string | null) }),
}
const actiesSpec: TableSpec<Actie> = {
  table: 'acties',
  toRow: (a) => ({ id: a.id, title: a.title, category_id: a.categoryId, agendapunt_id: n(a.agendapuntId), meeting_id: n(a.meetingId), door: n(a.door), deadline: n(a.deadline), status: a.status, toelichting: n(a.toelichting), opmerkingen: a.opmerkingen, created_at: a.createdAt, completed_at: n(a.completedAt) }),
  fromRow: (r) => ({ id: r.id as string, title: r.title as string, categoryId: r.category_id as string, agendapuntId: u(r.agendapunt_id as string | null), meetingId: u(r.meeting_id as string | null), door: u(r.door as string | null), deadline: u(r.deadline as string | null), status: r.status as Actie['status'], toelichting: u(r.toelichting as string | null), opmerkingen: (r.opmerkingen as Actie['opmerkingen']) ?? [], createdAt: r.created_at as string, completedAt: u(r.completed_at as string | null) }),
}
const besluitenSpec: TableSpec<Besluit> = {
  table: 'besluiten',
  toRow: (b) => ({ id: b.id, title: b.title, category_id: b.categoryId, agendapunt_id: n(b.agendapuntId), meeting_id: n(b.meetingId), date: b.date, toelichting: n(b.toelichting) }),
  fromRow: (r) => ({ id: r.id as string, title: r.title as string, categoryId: r.category_id as string, agendapuntId: u(r.agendapunt_id as string | null), meetingId: u(r.meeting_id as string | null), date: r.date as string, toelichting: u(r.toelichting as string | null) }),
}
const meetingsSpec: TableSpec<Meeting> = {
  table: 'meetings',
  toRow: (m) => ({ id: m.id, title: m.title, date: m.date, status: m.status, started_at: m.startedAt, ended_at: n(m.endedAt), sections: m.sections, step_index: m.stepIndex }),
  fromRow: (r) => ({ id: r.id as string, title: r.title as string, date: r.date as string, status: r.status as Meeting['status'], startedAt: r.started_at as string, endedAt: u(r.ended_at as string | null), sections: (r.sections as Meeting['sections']) ?? [], stepIndex: (r.step_index as number) ?? 0 }),
}

async function fetchAll<T extends { id: string }>(spec: TableSpec<T>): Promise<T[]> {
  const sb = supabase!
  let q = sb.from(spec.table).select('*')
  if (spec.order) q = q.order(spec.order, { ascending: true })
  const { data, error } = await q
  if (error) throw error
  return (data as Row[]).map(spec.fromRow)
}

/** Alleen rijen die echt veranderden gaan over de lijn; verdwenen rijen worden verwijderd. */
async function syncTable<T extends { id: string }>(spec: TableSpec<T>, prev: T[] | null, next: T[]) {
  const sb = supabase!
  const before = new Map((prev ?? []).map((x, i) => [x.id, JSON.stringify(spec.toRow(x, i))]))
  const upserts = next.map((x, i) => spec.toRow(x, i)).filter((r) => before.get(r.id as string) !== JSON.stringify(r))
  const keep = new Set(next.map((x) => x.id))
  const deletes = [...before.keys()].filter((id) => !keep.has(id))
  if (upserts.length) {
    const { error } = await sb.from(spec.table).upsert(upserts)
    if (error) throw error
  }
  if (deletes.length) {
    const { error } = await sb.from(spec.table).delete().in('id', deletes)
    if (error) throw error
  }
}

export const supabasePersistence: Persistence = {
  load: async () => {
    const sb = supabase!
    const [categories, agendapunten, acties, besluiten, meetings, settings] = await Promise.all([
      fetchAll(categoriesSpec),
      fetchAll(agendapuntenSpec),
      fetchAll(actiesSpec),
      fetchAll(besluitenSpec),
      fetchAll(meetingsSpec),
      sb.from('settings').select('*').eq('id', 'default').maybeSingle(),
    ])
    if (settings.error) throw settings.error
    if (categories.length === 0) return null // lege database
    return {
      version: DB_VERSION,
      nextMeetingDate: u((settings.data as Row | null)?.next_meeting_date as string | null | undefined),
      categories,
      agendapunten,
      acties,
      besluiten,
      meetings,
    }
  },
  save: async (prev, next) => {
    const sb = supabase!
    // Volgorde: eerst nieuwe/gewijzigde rijen, dan verwijderingen (zit in syncTable); tabellen zijn niet met FK's gekoppeld.
    await syncTable(categoriesSpec, prev?.categories ?? null, next.categories)
    await syncTable(agendapuntenSpec, prev?.agendapunten ?? null, next.agendapunten)
    await syncTable(actiesSpec, prev?.acties ?? null, next.acties)
    await syncTable(besluitenSpec, prev?.besluiten ?? null, next.besluiten)
    await syncTable(meetingsSpec, prev?.meetings ?? null, next.meetings)
    if (!prev || prev.nextMeetingDate !== next.nextMeetingDate) {
      const { error } = await sb.from('settings').upsert({ id: 'default', version: DB_VERSION, next_meeting_date: n(next.nextMeetingDate) })
      if (error) throw error
    }
  },
  subscribe: (onChange) => {
    const sb = supabase!
    const channel = sb
      .channel('vergaderapp-db')
      .on('postgres_changes', { event: '*', schema: 'public' }, () => onChange())
      .subscribe()
    return () => { void sb.removeChannel(channel) }
  },
}

export const persistence: Persistence = supabase ? supabasePersistence : localPersistence
