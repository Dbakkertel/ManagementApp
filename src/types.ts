export type ActieStatus = 'open' | 'in_uitvoering' | 'afgerond'

export interface Category {
  id: string
  name: string
  /** Gedempte tint die dit onderwerp overal in de app herkenbaar maakt. */
  color: string
  /** Vaste onderdelen van elke agenda die zelf geen losse punten dragen */
  fixed?: 'opening' | 'rondvraag'
}

export interface Opmerking {
  id: string
  date: string // ISO
  text: string
  meetingId?: string
}

/** Onderwerp op de doorlopende agenda; blijft staan tot het is afgehandeld. */
export interface Agendapunt {
  id: string
  title: string
  categoryId: string
  toelichting?: string
  ingebrachtDoor?: string
  createdAt: string // ISO date
  status: 'open' | 'afgehandeld'
  afgehandeldAt?: string
  afgehandeldIn?: string // meetingId
}

/** Rolt uit een vergadering (of wordt los toegevoegd). */
export interface Actie {
  id: string
  title: string
  categoryId: string
  agendapuntId?: string
  meetingId?: string
  door?: string
  deadline?: string // ISO date
  status: ActieStatus
  toelichting?: string
  opmerkingen: Opmerking[]
  createdAt: string // ISO date
  completedAt?: string
}

export interface Besluit {
  id: string
  title: string
  categoryId: string
  agendapuntId?: string
  meetingId?: string
  date: string // ISO date
  toelichting?: string
}

export type ItemOutcome = 'afgehandeld' | 'blijft_staan'

export interface MeetingItem {
  id: string
  agendapuntId: string
  title: string // snapshot
  notes: string
  status: 'te_bespreken' | 'besproken'
  outcome: ItemOutcome
}

export interface MeetingSection {
  id: string
  categoryId: string
  title: string
  notes: string
  items: MeetingItem[]
}

export type MeetingStatus = 'actief' | 'afgerond'

export interface Meeting {
  id: string
  title: string
  date: string // ISO date
  status: MeetingStatus
  startedAt: string
  endedAt?: string
  sections: MeetingSection[]
  stepIndex: number
}

export interface DB {
  version: number
  nextMeetingDate?: string
  categories: Category[]
  agendapunten: Agendapunt[]
  acties: Actie[]
  besluiten: Besluit[]
  meetings: Meeting[]
}
