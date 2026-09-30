import { useStore } from '../data/store'
import { useTafel } from './tafel-context'
import { tint } from '../lib/category'

/** Klikbare categorie: toont de tint en zet meteen de focus op dat onderwerp. */
export function CategoryChip({ categoryId, size = 'sm' }: { categoryId: string; size?: 'sm' | 'md' }) {
  const { category, categoryColor } = useStore()
  const { setFocusCategory, focusCategoryId } = useTafel()
  const name = category(categoryId)?.name
  if (!name) return null
  const color = categoryColor(categoryId)
  const active = focusCategoryId === categoryId
  return (
    <button
      onClick={(e) => { e.stopPropagation(); setFocusCategory(active ? undefined : categoryId) }}
      title={active ? 'Focus opheffen' : `Alleen ${name} tonen`}
      style={{ color, background: active ? tint(color, 22) : tint(color, 11) }}
      className={`inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-md font-semibold transition-[filter,transform] duration-150 hover:brightness-95 active:scale-95 ${
        size === 'md' ? 'px-2 py-0.5 text-[0.6875rem]' : 'px-1.5 py-px text-[0.6875rem]'
      }`}
    >
      <span className="size-1.5 shrink-0 rounded-full" style={{ background: color }} />
      <span className="truncate">{name}</span>
    </button>
  )
}

/** Kaal stipje, voor rijen waar de naam al uit de context blijkt. */
export function CategoryDot({ categoryId, className = 'size-1.5' }: { categoryId: string; className?: string }) {
  const { categoryColor } = useStore()
  return <span className={`${className} shrink-0 rounded-full`} style={{ background: categoryColor(categoryId) }} />
}
