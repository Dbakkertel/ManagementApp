export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10)
}

const fmtLong = new Intl.DateTimeFormat('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' })
const fmtLongYear = new Intl.DateTimeFormat('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const fmtShort = new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'short' })
const fmtMonth = new Intl.DateTimeFormat('nl-NL', { month: 'long', year: 'numeric' })
const fmtTime = new Intl.DateTimeFormat('nl-NL', { hour: '2-digit', minute: '2-digit' })

export function formatLong(iso: string): string {
  const d = new Date(iso)
  const sameYear = d.getFullYear() === new Date().getFullYear()
  return (sameYear ? fmtLong : fmtLongYear).format(d)
}
export function formatShort(iso: string): string {
  return fmtShort.format(new Date(iso))
}
export function formatMonth(iso: string): string {
  return capitalize(fmtMonth.format(new Date(iso)))
}
export function formatTime(iso: string): string {
  return fmtTime.format(new Date(iso))
}
export function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export function daysUntil(isoDate: string): number {
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  const target = new Date(isoDate)
  target.setHours(0, 0, 0, 0)
  return Math.round((target.getTime() - now.getTime()) / 86400000)
}

export function deadlineLabel(isoDate: string): { text: string; urgent: boolean; late: boolean } {
  const d = daysUntil(isoDate)
  if (d < 0) return { text: `${Math.abs(d)} ${Math.abs(d) === 1 ? 'dag' : 'dagen'} te laat`, urgent: true, late: true }
  if (d === 0) return { text: 'vandaag', urgent: true, late: false }
  if (d === 1) return { text: 'morgen', urgent: true, late: false }
  if (d <= 7) return { text: `over ${d} dagen`, urgent: false, late: false }
  return { text: formatShort(isoDate), urgent: false, late: false }
}

export function relativeDay(isoDate: string): string {
  const d = daysUntil(isoDate)
  if (d === 0) return 'Vandaag'
  if (d === 1) return 'Morgen'
  if (d > 1 && d < 14) return `Over ${d} dagen`
  return capitalize(formatLong(isoDate))
}

export function elapsed(startISO: string, nowMs: number): string {
  const sec = Math.max(0, Math.floor((nowMs - new Date(startISO).getTime()) / 1000))
  const m = Math.floor(sec / 60)
  const h = Math.floor(m / 60)
  if (h > 0) return `${h}:${String(m % 60).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`
  return `${m}:${String(sec % 60).padStart(2, '0')}`
}
