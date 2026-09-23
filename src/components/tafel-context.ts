import { createContext, useContext } from 'react'

export type DetailKind = 'agendapunt' | 'actie' | 'besluit'
export interface DetailRef { kind: DetailKind; id: string }

export interface TafelAPI {
  openDetail: (ref: DetailRef) => void
  /** Markeer een id als zojuist ontstaan: de rij rolt de baan in met een gloed. */
  flash: (id: string) => void
  isFlashed: (id: string) => boolean
  activeMeetingId?: string
  currentAgendapuntId?: string
  currentCategoryId?: string
  /** Eén onderwerp in beeld: alle drie de banen filteren mee. */
  focusCategoryId?: string
  setFocusCategory: (id: string | undefined) => void
}

export const TafelContext = createContext<TafelAPI | null>(null)

export function useTafel(): TafelAPI {
  const ctx = useContext(TafelContext)
  if (!ctx) throw new Error('useTafel buiten Tafel gebruikt')
  return ctx
}

// Extern aanroepbaar (⌘K) zonder context
let externalOpen: ((ref: DetailRef) => void) | null = null
export function registerDetailOpener(fn: ((ref: DetailRef) => void) | null) {
  externalOpen = fn
}
export function openDetailExternal(ref: DetailRef) {
  externalOpen?.(ref)
}
