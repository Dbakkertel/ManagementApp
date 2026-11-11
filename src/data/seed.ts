import type { DB } from '../types'

function iso(daysFromNow: number): string {
  const d = new Date()
  d.setDate(d.getDate() + daysFromNow)
  return d.toISOString().slice(0, 10)
}

export const DB_VERSION = 6

/** Schone start voor een nieuwe vergadering: alleen de agenda-indeling. */
export function emptyDB(): DB {
  const { categories } = seedDB()
  return { version: DB_VERSION, categories, agendapunten: [], acties: [], besluiten: [], meetings: [] }
}

export function seedDB(): DB {
  return {
    version: DB_VERSION,
    nextMeetingDate: iso(1),
    categories: [
      { id: 'c-opening', name: 'Opening & mededelingen', color: '#6E6259', fixed: 'opening' },
      { id: 'c-personeel', name: 'Personeel & Organisatie', color: '#8A5A2B' },
      { id: 'c-bewoners', name: 'Bewoners & Cliëntenzorg', color: '#2A6E60' },
      { id: 'c-facilitair', name: 'Facilitair & Huisvesting', color: '#4E6491' },
      { id: 'c-financieel', name: 'Financieel', color: '#5F6238' },
      { id: 'c-organisatie', name: 'Organisatiebrede zaken', color: '#8A4B7A' },
      { id: 'c-projecten', name: 'Projecten', color: '#5B4E8C' },
      { id: 'c-overig', name: 'Overig', color: '#6E6259' },
      { id: 'c-rondvraag', name: 'Rondvraag & sluiting', color: '#6E6259', fixed: 'rondvraag' },
    ],
    agendapunten: [
      {
        id: 'ag-jaarplan',
        title: 'Jaarplan 2027',
        categoryId: 'c-personeel',
        toelichting: 'Speerpunten bepalen voor het concept dat mee moet naar het Q-gesprek.',
        ingebrachtDoor: 'Ineke',
        createdAt: iso(-29),
        status: 'open',
      },
      {
        id: 'ag-welzijn',
        title: 'Van zorggerichte benadering naar wonen én welzijn',
        categoryId: 'c-bewoners',
        toelichting:
          'Concept voor het anders werken met anders geschoolden in de functie van leefondersteuners. Reacties van het locatieoverleg zijn binnen; nu definitief maken.',
        ingebrachtDoor: 'Ineke',
        createdAt: iso(-120),
        status: 'open',
      },
      {
        id: 'ag-bhv',
        title: 'BHV-ontruimingsoefening najaar',
        categoryId: 'c-facilitair',
        toelichting: 'Datum prikken zodra de BHV-planner terug is van verlof.',
        ingebrachtDoor: 'Marcel',
        createdAt: iso(-10),
        status: 'open',
      },
      {
        id: 'ag-huisregels',
        title: 'Huisregels vaststellen',
        categoryId: 'c-organisatie',
        toelichting: 'Feedback van bijna iedereen is binnen; concept ligt klaar om vast te stellen.',
        ingebrachtDoor: 'Nick',
        createdAt: iso(-60),
        status: 'open',
      },
      {
        id: 'ag-stavaza',
        title: 'Stand van zaken projecten voor het Q-gesprek',
        categoryId: 'c-projecten',
        ingebrachtDoor: 'Ineke',
        createdAt: iso(-6),
        status: 'open',
      },
      {
        id: 'ag-woonzorg',
        title: 'Inzet woonzorgmedewerkers Velserduin-breed',
        categoryId: 'c-projecten',
        toelichting: 'Eén duidelijk takenpakket voor alle afdelingen.',
        ingebrachtDoor: 'Teammanagers',
        createdAt: iso(-43),
        status: 'open',
      },
      {
        id: 'ag-medido',
        title: 'Medido medicatielevering',
        categoryId: 'c-bewoners',
        ingebrachtDoor: 'Emma',
        createdAt: iso(-200),
        status: 'afgehandeld',
        afgehandeldAt: iso(-160),
        afgehandeldIn: 'mt-prev2',
      },
    ],
    acties: [
      {
        id: 'a-bekwaamheid',
        title: 'Bekwaamheden per team in kaart brengen',
        categoryId: 'c-personeel',
        agendapuntId: 'ag-jaarplan',
        meetingId: 'mt-prev',
        door: 'Emma',
        deadline: iso(12),
        status: 'in_uitvoering',
        toelichting: 'Overzicht per team van bevoegd- en bekwaamheden, inclusief verloopdatums.',
        opmerkingen: [
          { id: 'o-1', date: iso(-13), text: 'Format afgestemd met de leerafdeling; teams vullen deze maand aan.', meetingId: 'mt-prev' },
        ],
        createdAt: iso(-29),
      },
      {
        id: 'a-huisregels',
        title: 'Feedback huisregels verwerken in definitief concept',
        categoryId: 'c-organisatie',
        agendapuntId: 'ag-huisregels',
        meetingId: 'mt-prev',
        door: 'Nick',
        deadline: iso(-2),
        status: 'in_uitvoering',
        opmerkingen: [],
        createdAt: iso(-13),
      },
      {
        id: 'a-stavaza',
        title: 'Stavaza per project bundelen',
        categoryId: 'c-projecten',
        agendapuntId: 'ag-stavaza',
        meetingId: 'mt-prev',
        door: 'Ineke, Nick',
        deadline: iso(8),
        status: 'open',
        opmerkingen: [],
        createdAt: iso(-13),
      },
      {
        id: 'a-bhv-datum',
        title: 'Datum ontruimingsoefening afstemmen met BHV-planner',
        categoryId: 'c-facilitair',
        agendapuntId: 'ag-bhv',
        meetingId: 'mt-prev',
        door: 'Marcel',
        deadline: iso(21),
        status: 'open',
        opmerkingen: [],
        createdAt: iso(-13),
      },
      {
        id: 'a-airco',
        title: 'Mobiele airco regelen voor afdeling Schelpen',
        categoryId: 'c-facilitair',
        meetingId: 'mt-prev2',
        door: 'Marcel',
        status: 'afgerond',
        opmerkingen: [{ id: 'o-4', date: iso(-92), text: 'Airco geplaatst; rolluik wordt in Q4 vervangen.' }],
        createdAt: iso(-106),
        completedAt: iso(-92),
      },
      {
        id: 'a-rookvrij',
        title: 'Rookplek verplaatsen naar binnentuin',
        categoryId: 'c-organisatie',
        meetingId: 'mt-prev2',
        door: 'Ineke',
        status: 'afgerond',
        opmerkingen: [{ id: 'o-5', date: iso(-75), text: 'Borden opgehangen; medewerkers geïnformeerd.' }],
        createdAt: iso(-120),
        completedAt: iso(-75),
      },
    ],
    besluiten: [
      {
        id: 'b-baxter',
        title: 'Startdag baxterrol verschuift naar maandag voor Medido-cliënten',
        categoryId: 'c-bewoners',
        agendapuntId: 'ag-medido',
        meetingId: 'mt-prev2',
        date: iso(-160),
        toelichting: 'Geeft de zorg drie dagen speling tussen levering en startdag; verkleint de kans op storingen.',
      },
      {
        id: 'b-dagvdzorg',
        title: 'Dag van de Zorg: twee rondes (07:00–08:00 en 10:30–11:30)',
        categoryId: 'c-personeel',
        date: iso(-126),
      },
      {
        id: 'b-incident',
        title: 'Incidentencommissie: elke afdeling levert één collega',
        categoryId: 'c-organisatie',
        date: iso(-176),
      },
      {
        id: 'b-roostercoach',
        title: 'Nieuwe roostercoach start per 1 oktober',
        categoryId: 'c-personeel',
        meetingId: 'mt-prev',
        date: iso(-13),
      },
    ],
    meetings: [
      {
        id: 'mt-prev2',
        title: 'MT-overleg',
        date: iso(-41),
        status: 'afgerond',
        startedAt: new Date(Date.now() - 41 * 86400000).toISOString(),
        endedAt: new Date(Date.now() - 41 * 86400000 + 4500000).toISOString(),
        stepIndex: 0,
        sections: [
          { id: 's2-open', categoryId: 'c-opening', title: 'Opening & mededelingen', notes: 'Zomerbezetting is rond. Vakantieplanning Q4 volgt in september.', items: [] },
          {
            id: 's2-bew',
            categoryId: 'c-bewoners',
            title: 'Bewoners & Cliëntenzorg',
            notes: '',
            items: [
              { id: 'i2-medido', agendapuntId: 'ag-medido', title: 'Medido medicatielevering', notes: 'Alle opties doorgenomen met de apotheek. Startdag verschuift naar maandag voor Medido-cliënten.', status: 'besproken', outcome: 'afgehandeld' },
            ],
          },
          { id: 's2-rond', categoryId: 'c-rondvraag', title: 'Rondvraag & sluiting', notes: 'Geen punten.', items: [] },
        ],
      },
      {
        id: 'mt-prev',
        title: 'MT-overleg',
        date: iso(-13),
        status: 'afgerond',
        startedAt: new Date(Date.now() - 13 * 86400000).toISOString(),
        endedAt: new Date(Date.now() - 13 * 86400000 + 4980000).toISOString(),
        stepIndex: 0,
        sections: [
          { id: 's-open', categoryId: 'c-opening', title: 'Opening & mededelingen', notes: 'Griepvaccinatie voor medewerkers wordt in november aangeboden.', items: [] },
          {
            id: 's-pers',
            categoryId: 'c-personeel',
            title: 'Personeel & Organisatie',
            notes: '',
            items: [
              { id: 'i-jaarplan', agendapuntId: 'ag-jaarplan', title: 'Jaarplan 2027', notes: 'Eerste aanzet besproken. Speerpunten volgen uit het Q-gesprek; bekwaamheden per team zijn input.', status: 'besproken', outcome: 'blijft_staan' },
            ],
          },
          {
            id: 's-fac',
            categoryId: 'c-facilitair',
            title: 'Facilitair & Huisvesting',
            notes: '',
            items: [
              { id: 'i-bhv', agendapuntId: 'ag-bhv', title: 'BHV-ontruimingsoefening najaar', notes: 'Rolluik Schelpen wordt in Q4 vervangen. Oefening plannen zodra de BHV-planner terug is.', status: 'besproken', outcome: 'blijft_staan' },
            ],
          },
          {
            id: 's-org',
            categoryId: 'c-organisatie',
            title: 'Organisatiebrede zaken',
            notes: '',
            items: [
              { id: 'i-huis', agendapuntId: 'ag-huisregels', title: 'Huisregels vaststellen', notes: 'Feedback is grotendeels binnen; Nick verwerkt het in een definitief concept voor de volgende keer.', status: 'besproken', outcome: 'blijft_staan' },
            ],
          },
          {
            id: 's-proj',
            categoryId: 'c-projecten',
            title: 'Projecten',
            notes: '',
            items: [
              { id: 'i-stavaza', agendapuntId: 'ag-stavaza', title: 'Stand van zaken projecten voor het Q-gesprek', notes: 'Per project een half A4 stavaza; Ineke en Nick bundelen.', status: 'besproken', outcome: 'blijft_staan' },
            ],
          },
          { id: 's-rond', categoryId: 'c-rondvraag', title: 'Rondvraag & sluiting', notes: 'Emma vraagt aandacht voor de bezetting rond de feestdagen; komt terug op het volgende overleg.', items: [] },
        ],
      },
    ],
  }
}
