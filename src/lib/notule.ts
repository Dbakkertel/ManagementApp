import type { Actie, Meeting, Opmerking } from '../types'

export interface ActieUpdate { a: Actie; opm: Opmerking[] }

/** Opmerkingen die tijdens dit overleg bij een actie zijn geschreven.
 *  Nieuwe opmerkingen dragen de meetingId; oudere zonder id vallen terug op het tijdvak van het overleg. */
export function opmerkingenIn(a: Actie, m: Meeting): Opmerking[] {
  // Zonder eindtijd (bijv. notulen uit de oude lijst) is er geen tijdvak: alleen expliciet gekoppelde opmerkingen
  if (!m.endedAt) return a.opmerkingen.filter((o) => o.meetingId === m.id)
  const end = m.endedAt
  return a.opmerkingen.filter((o) => (o.meetingId ? o.meetingId === m.id : o.date >= m.startedAt && o.date <= end))
}

/** Lopende acties (niet uit dit overleg zelf) die in dit overleg zijn bijgewerkt. */
export function actieUpdates(acties: Actie[], m: Meeting): ActieUpdate[] {
  return acties
    .filter((a) => a.meetingId !== m.id)
    .map((a) => ({ a, opm: opmerkingenIn(a, m) }))
    .filter((u) => u.opm.length > 0)
}

/** Acties die liepen ten tijde van het overleg: aangemaakt op of vóór de overlegdatum
 *  en niet al vóór die datum afgerond. De getoonde status is de huidige stand. */
export function actielijstOp(acties: Actie[], m: Meeting, categoryOrder: string[] = []): Actie[] {
  const pos = (id: string) => { const i = categoryOrder.indexOf(id); return i === -1 ? 999 : i }
  return acties
    .filter((a) => a.createdAt <= m.date && !(a.status === 'afgerond' && a.completedAt && a.completedAt < m.date))
    .sort((a, b) => pos(a.categoryId) - pos(b.categoryId) || (a.deadline ?? '9999').localeCompare(b.deadline ?? '9999'))
}
