// Instellingen per vergadering. Elke Vercel-deploy kan deze via environment
// variables zetten; zonder variabelen is het de MT-versie van Velserduin.
const env = import.meta.env

function v(key: string, fallback: string): string {
  const val = (env[key] as string | undefined)?.trim()
  return val ? val : fallback
}

export const APP = {
  /** Naam in de kop, bijv. "MT Velserduin" */
  name: v('VITE_APP_NAME', 'MT Velserduin'),
  /** Regel onder de naam */
  subtitle: v('VITE_APP_SUBTITLE', 'Actie- & besluitenlijst'),
  /** Standaardtitel van een nieuwe vergadering en de notule, bijv. "MT-overleg" */
  meetingTitle: v('VITE_MEETING_TITLE', 'MT-overleg'),
  /** Wie er vergadert, in lopende tekst: "Wat het MT heeft vastgesteld" */
  group: v('VITE_GROUP', 'het MT'),
  /** Sleutel voor de lokale cache in de browser */
  storageKey: v('VITE_STORAGE_KEY', 'vergaderapp.velserduin.v6'),
}
