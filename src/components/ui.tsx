import { useEffect, useState, type ReactNode } from 'react'
import type { ActieStatus } from '../types'
import { Check, Circle, CircleDot, Trash2 } from 'lucide-react'

export const EASE = [0.23, 1, 0.32, 1] as const
export const SPRING = { type: 'spring', stiffness: 420, damping: 34, mass: 0.9 } as const
export const SPRING_SOFT = { type: 'spring', stiffness: 260, damping: 30 } as const

export const STATUS_META: Record<ActieStatus, { label: string; cls: string; dot: string }> = {
  open: { label: 'Open', cls: 'bg-surface text-ink-soft border border-line-strong', dot: 'border-2 border-line-strong text-transparent hover:border-rose' },
  in_uitvoering: { label: 'In uitvoering', cls: 'bg-rose-soft text-rose-deep', dot: 'bg-rose-soft text-rose' },
  afgerond: { label: 'Afgerond', cls: 'bg-ground-deep text-ink-faint', dot: 'bg-ok-soft text-ok' },
}
export const STATUS_ORDER: ActieStatus[] = ['open', 'in_uitvoering', 'afgerond']
export function nextStatus(s: ActieStatus): ActieStatus {
  return STATUS_ORDER[(STATUS_ORDER.indexOf(s) + 1) % STATUS_ORDER.length]
}

export function StatusIcon({ status, className = 'size-3.5' }: { status: ActieStatus; className?: string }) {
  if (status === 'afgerond') return <Check className={className} strokeWidth={3} />
  if (status === 'in_uitvoering') return <CircleDot className={className} strokeWidth={2.6} />
  return <Circle className={className} strokeWidth={2.6} />
}

/** Ronde statusknop in lijsten: klik = volgende status. */
export function StatusDot({ status, onCycle, size = 'size-6' }: { status: ActieStatus; onCycle?: (s: ActieStatus) => void; size?: string }) {
  const meta = STATUS_META[status]
  const cls = `grid ${size} shrink-0 place-items-center rounded-full transition-[transform,background-color,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] ${meta.dot}`
  if (!onCycle) return <span className={cls} title={meta.label}><StatusIcon status={status} className="size-3" /></span>
  return (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); onCycle(nextStatus(status)) }}
      title={`${meta.label} → ${STATUS_META[nextStatus(status)].label.toLowerCase()}`}
      className={`${cls} cursor-pointer hover:scale-110 active:scale-90`}
    >
      <StatusIcon status={status} className="size-3" />
    </button>
  )
}

export function StatusPill({ status, size = 'md' }: { status: ActieStatus; size?: 'sm' | 'md' }) {
  const meta = STATUS_META[status]
  return (
    <span className={`inline-flex items-center rounded-full font-semibold whitespace-nowrap ${size === 'sm' ? 'gap-1 px-2 py-0.5 text-[0.6875rem]' : 'gap-1.5 px-2.5 py-1 text-xs'} ${meta.cls}`}>
      <StatusIcon status={status} className={size === 'sm' ? 'size-3' : 'size-3.5'} />
      {meta.label}
    </span>
  )
}

export function EmptyState({ icon, title, children }: { icon: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-line-strong px-6 py-10 text-center">
      <span className="text-ink-faint">{icon}</span>
      <p className="font-semibold text-ink-soft">{title}</p>
      {children && <div className="max-w-xs text-sm text-ink-faint">{children}</div>}
    </div>
  )
}

const btnBase =
  'inline-flex cursor-pointer items-center justify-center gap-2 text-sm font-semibold transition-[transform,background-color,border-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40'

export const btnPrimary = `${btnBase} rounded-xl bg-rose-deep px-5 py-2.5 text-white shadow-lift hover:bg-rose hover:shadow-float`
export const btnDark = `${btnBase} rounded-xl bg-ink px-5 py-2.5 text-blush shadow-lift hover:bg-plum-deep`
export const btnSecondary = `${btnBase} rounded-xl border border-line-strong bg-surface px-4 py-2 text-ink hover:border-ink-faint hover:bg-ground`
export const btnGhost = `${btnBase} rounded-lg px-3 py-1.5 text-ink-soft hover:bg-ground-deep hover:text-ink`
export const iconBtn = `grid cursor-pointer place-items-center rounded-lg text-ink-faint transition-[transform,background-color,color] duration-150 hover:bg-ground-deep hover:text-ink active:scale-90`

export const inputCls =
  'w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint transition-[box-shadow,border-color] duration-150 focus:border-rose focus:outline-none focus:ring-[3px] focus:ring-rose/15'
export const inputQuiet =
  'w-full bg-transparent text-ink placeholder:text-ink-faint focus:outline-none'

/** Tweestaps verwijderen zonder native popup: eerste klik vraagt, tweede klik doet. */
export function ConfirmDelete({ onConfirm, label = 'Verwijderen', compact }: { onConfirm: () => void; label?: string; compact?: boolean }) {
  const [armed, setArmed] = useState(false)
  useEffect(() => {
    if (!armed) return
    const t = setTimeout(() => setArmed(false), 3500)
    return () => clearTimeout(t)
  }, [armed])
  return (
    <button
      onClick={() => (armed ? onConfirm() : setArmed(true))}
      onBlur={() => setArmed(false)}
      title={armed ? 'Klik nogmaals om definitief te verwijderen' : label}
      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg text-xs font-semibold transition-[background-color,color,transform] duration-150 active:scale-[0.97] ${
        compact ? 'p-1' : 'px-2.5 py-1.5'
      } ${armed ? 'bg-danger text-white' : 'text-danger hover:bg-danger-soft'}`}
    >
      <Trash2 className="size-3.5" strokeWidth={2} />
      {!compact && (armed ? 'Zeker? Verwijder' : label)}
      {compact && armed && <span>Zeker?</span>}
    </button>
  )
}
