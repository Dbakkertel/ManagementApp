import { Document, Font, Image, Page, StyleSheet, Text, View, pdf } from '@react-pdf/renderer'
import geist400 from '@fontsource/geist/files/geist-latin-400-normal.woff?url'
import geist600 from '@fontsource/geist/files/geist-latin-600-normal.woff?url'
import geist700 from '@fontsource/geist/files/geist-latin-700-normal.woff?url'
import type { Actie, Besluit, Meeting, MeetingItem, MeetingSection } from '../types'
import { capitalize, formatLong, formatShort, formatTime } from './format'
import { opmerkingenIn, type ActieUpdate } from './notule'
import { APP } from '../config'

Font.register({
  family: 'Geist',
  fonts: [
    { src: geist400, fontWeight: 400 },
    { src: geist600, fontWeight: 600 },
    { src: geist700, fontWeight: 700 },
  ],
})
// Geen woordafbreking met koppeltekens in het Nederlands
Font.registerHyphenationCallback((w) => [w])

const C = {
  ink: '#2a1f24', soft: '#5f5157', faint: '#736469', line: '#ece1de',
  rose: '#c8114a', roseWash: '#fff4f7', plum: '#7a1b4c', plumSoft: '#f4e2eb', ok: '#276a44', okSoft: '#e1f0e6', ground: '#f3eae7',
}

const s = StyleSheet.create({
  page: { fontFamily: 'Geist', fontSize: 10.5, color: C.ink, paddingTop: 52, paddingBottom: 60, paddingHorizontal: 54, lineHeight: 1.45 },
  kicker: { fontSize: 9.5, fontWeight: 600, color: C.rose },
  title: { fontSize: 24, lineHeight: 1.15, fontWeight: 700, letterSpacing: -0.4, marginTop: 6, marginBottom: 6 },
  meta: { fontSize: 10, lineHeight: 1.4, color: C.soft },
  counts: { flexDirection: 'row', gap: 14, marginTop: 8, fontSize: 9.5, fontWeight: 600, color: C.soft },
  rule: { borderBottomWidth: 1.5, borderBottomColor: C.ink, marginTop: 14, marginBottom: 6 },
  section: { marginTop: 16, paddingBottom: 10, borderBottomWidth: 0.6, borderBottomColor: C.line },
  h2: { fontSize: 14, lineHeight: 1.3, fontWeight: 700, letterSpacing: -0.2 },
  h2num: { color: C.faint },
  body: { fontSize: 10.5, marginTop: 4 },
  item: { marginTop: 10 },
  itemHead: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  h3: { fontSize: 11.5, fontWeight: 700, flexShrink: 1, maxWidth: '100%' },
  tag: { fontSize: 7.5, lineHeight: 1.3, fontWeight: 600, flexShrink: 0, paddingHorizontal: 5, paddingVertical: 2, borderRadius: 3 },
  muted: { color: C.faint, fontSize: 9.5, marginTop: 2 },
  box: { flexDirection: 'row', gap: 8, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 7, marginTop: 6 },
  boxIcon: { width: 14, height: 14, borderRadius: 4, marginTop: 1 },
  boxLabel: { fontSize: 7.5, fontWeight: 600 },
  boxTitle: { fontSize: 10.5, lineHeight: 1.35, fontWeight: 600, marginTop: 1 },
  boxMeta: { fontSize: 9, color: C.faint, marginTop: 1 },
  opm: { fontSize: 9.5, color: C.soft, marginTop: 3, paddingLeft: 7, borderLeftWidth: 1.2, borderLeftColor: '#f0b9c9' },
  updHead: { fontSize: 7.5, fontWeight: 600, color: C.faint, marginTop: 8 },
  // Vanaf de bovenkant geplaatst: met 'bottom' + regelhoogte op de pagina verdwijnt een vaste voet in react-pdf.
  // A4 is 841.89pt hoog; dit zet de voet ~28pt boven de onderrand.
  footer: { position: 'absolute', left: 54, right: 54, top: 802, flexDirection: 'row', justifyContent: 'space-between', fontSize: 8.5, color: C.faint },
})

export interface NotuleData {
  /** Zorgbalans-logo als PNG-dataURL (optioneel) */
  logo?: string | null
  meeting: Meeting
  duration: number | null
  acties: Actie[]
  besluiten: Besluit[]
  sections: { s: MeetingSection; fixed: boolean; items: { it: MeetingItem; a: Actie[]; b: Besluit[] }[]; looseA: Actie[]; looseB: Besluit[]; updates: ActieUpdate[] }[]
  restA: Actie[]
  restB: Besluit[]
  restU: ActieUpdate[]
  /** Acties die liepen ten tijde van het overleg (huidige status) */
  actielijst: Actie[]
  categoryName: (id: string) => string
}

const STATUS: Record<Actie['status'], string> = { open: 'Open', in_uitvoering: 'In uitvoering', afgerond: 'Afgerond' }
const STATUS_TAG: Record<Actie['status'], { bg: string; fg: string }> = {
  open: { bg: '#ffffff', fg: C.soft },
  in_uitvoering: { bg: '#fde3eb', fg: C.rose },
  afgerond: { bg: C.okSoft, fg: C.ok },
}
function StatusTag({ status }: { status: Actie['status'] }) {
  const t = STATUS_TAG[status]
  return <Text style={[s.tag, { backgroundColor: t.bg, color: t.fg, borderWidth: status === 'open' ? 0.6 : 0, borderColor: C.line }]}>{STATUS[status]}</Text>
}

function Opm({ a, m }: { a: Actie; m: Meeting }) {
  const list = opmerkingenIn(a, m)
  if (list.length === 0) return null
  return (
    <View style={s.opm}>
      {list.map((o) => <Text key={o.id}>{o.text}</Text>)}
    </View>
  )
}

function Updated({ list, m }: { list: ActieUpdate[]; m: Meeting }) {
  if (list.length === 0) return null
  return (
    <>
      <Text style={s.updHead}>Lopende acties · bijgewerkt in dit overleg</Text>
      {list.map(({ a }) => (
        <View key={a.id} style={[s.box, { backgroundColor: C.ground, marginTop: 4 }]} wrap={false}>
          <View style={[s.boxIcon, { backgroundColor: C.faint, borderRadius: 7 }]} />
          <View style={{ flex: 1 }}>
            <Text style={s.boxTitle}>{a.title}</Text>
            <Text style={s.boxMeta}>{[a.door && `Door ${a.door}`, a.deadline && `deadline ${formatShort(a.deadline)}`, STATUS[a.status]].filter(Boolean).join(' · ')}</Text>
            <Opm a={a} m={m} />
          </View>
        </View>
      ))}
    </>
  )
}

function Rolled({ a, b, m }: { a: Actie[]; b: Besluit[]; m: Meeting }) {
  return (
    <>
      {b.map((x) => (
        <View key={x.id} style={[s.box, { backgroundColor: C.plumSoft }]} wrap={false}>
          <View style={[s.boxIcon, { backgroundColor: C.plum }]} />
          <View style={{ flex: 1 }}>
            <Text style={[s.boxLabel, { color: C.plum }]}>Besluit</Text>
            <Text style={s.boxTitle}>{x.title}</Text>
            {x.toelichting ? <Text style={[s.boxMeta, { color: C.soft, fontSize: 9.5 }]}>{x.toelichting}</Text> : null}
          </View>
        </View>
      ))}
      {a.map((x) => (
        <View key={x.id} style={[s.box, { backgroundColor: C.roseWash }]} wrap={false}>
          <View style={[s.boxIcon, { backgroundColor: C.rose }]} />
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <Text style={[s.boxLabel, { color: C.rose }]}>Actie</Text>
              <StatusTag status={x.status} />
            </View>
            <Text style={s.boxTitle}>{x.title}</Text>
            <Text style={s.boxMeta}>{[x.door && `Door ${x.door}`, x.deadline && `deadline ${formatShort(x.deadline)}`].filter(Boolean).join(' · ')}</Text>
            <Opm a={x} m={m} />
          </View>
        </View>
      ))}
    </>
  )
}

function NotuleDoc({ d }: { d: NotuleData }) {
  const m = d.meeting
  return (
    <Document title={`Notule ${m.title} ${m.date}`} author={APP.name} language="nl">
      <Page size="A4" style={s.page}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
          <View style={{ flex: 1 }}>
            <Text style={s.kicker}>Notule</Text>
            <Text style={s.title}>{m.title}</Text>
            <Text style={s.meta}>
              {capitalize(formatLong(m.date))}
              {m.endedAt ? ` · ${formatTime(m.startedAt)}–${formatTime(m.endedAt)} uur (${d.duration} min)` : ''}
            </Text>
          </View>
          {d.logo ? <Image src={d.logo} style={{ width: 46, height: 46 }} /> : null}
        </View>
        <View style={s.counts}>
          <Text>{d.acties.length} {d.acties.length === 1 ? 'actie' : 'acties'}</Text>
          <Text>{d.besluiten.length} {d.besluiten.length === 1 ? 'besluit' : 'besluiten'}</Text>
        </View>
        <View style={s.rule} />

        {d.sections.map(({ s: sec, fixed, items, looseA, looseB, updates }, i) => (
          <View key={sec.id} style={s.section}>
            <Text style={s.h2}><Text style={s.h2num}>{i + 1}.  </Text>{sec.title}</Text>
            {fixed && sec.notes.trim() ? <Text style={s.body}>{sec.notes.trim()}</Text> : null}
            {items.map(({ it, a, b }) => {
              const tag = it.status !== 'besproken' ? { t: 'Niet besproken', bg: C.ground, fg: C.faint } : it.outcome === 'afgehandeld' ? { t: 'Afgehandeld', bg: C.okSoft, fg: C.ok } : { t: 'Blijft op de agenda', bg: '#fde3eb', fg: C.rose }
              return (
                <View key={it.id} style={s.item}>
                  <View style={s.itemHead}>
                    <Text style={s.h3}>{it.title}</Text>
                    <Text style={[s.tag, { backgroundColor: tag.bg, color: tag.fg }]}>{tag.t}</Text>
                  </View>
                  {it.notes.trim() ? <Text style={s.body}>{it.notes.trim()}</Text> : it.status === 'besproken' ? <Text style={s.muted}>Geen aantekeningen.</Text> : null}
                  <Rolled a={a} b={b} m={m} />
                </View>
              )
            })}
            <Rolled a={looseA} b={looseB} m={m} />
            <Updated list={updates} m={m} />
          </View>
        ))}

        {(d.restA.length > 0 || d.restB.length > 0 || d.restU.length > 0) && (
          <View style={s.section}>
            <Text style={s.h2}>Overig uit dit overleg</Text>
            <Rolled a={d.restA} b={d.restB} m={m} />
            <Updated list={d.restU} m={m} />
          </View>
        )}

        {d.actielijst.length > 0 && (
          <View style={[s.section, { borderBottomWidth: 0 }]}>
            <Text style={s.h2}>Actielijst</Text>
            <Text style={s.muted}>Alle acties die liepen ten tijde van dit overleg, met hun huidige status.</Text>
            {d.actielijst.map((a) => (
              <View key={a.id} wrap={false} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingVertical: 5, borderBottomWidth: 0.6, borderBottomColor: C.line }}>
                <View style={{ flex: 1 }}>
                  <Text style={[s.boxTitle, a.status === 'afgerond' ? { color: C.faint } : {}]}>{a.title}</Text>
                  <Text style={s.boxMeta}>{[d.categoryName(a.categoryId), a.door, a.deadline && `deadline ${formatShort(a.deadline)}`].filter(Boolean).join(' · ')}</Text>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 2 }}>
                  <StatusTag status={a.status} />
                  {a.status === 'afgerond' && a.completedAt && a.completedAt > m.date ? <Text style={{ fontSize: 7.5, color: C.faint }}>op {formatShort(a.completedAt)}</Text> : null}
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={s.footer} fixed>
          <Text>{APP.name} · notule {formatShort(m.date)}</Text>
          <Text render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
        </View>
      </Page>
    </Document>
  )
}

export async function downloadNotulePdf(d: NotuleData): Promise<void> {
  const blob = await pdf(<NotuleDoc d={d} />).toBlob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `Notule ${d.meeting.title} ${d.meeting.date}.pdf`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}
