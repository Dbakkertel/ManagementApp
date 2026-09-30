import { useState } from 'react'
import { motion } from 'framer-motion'
import { X } from 'lucide-react'
import { EASE, btnPrimary, btnGhost, inputCls } from '../ui'
import { useStore } from '../../data/store'
import { DateField, SelectField } from '../fields'

export interface QuickFormValues {
  title: string
  extra: string
  date: string
  categoryId?: string
  /** Toelichting (alleen gevuld als withNote aan staat) */
  note: string
}

/** Compact inline-formulier voor nieuwe punten/acties/besluiten binnen een baan. */
export function QuickForm({
  label,
  placeholder,
  extraPlaceholder,
  withDate,
  withCategory,
  withNote,
  notePlaceholder = 'Toelichting (optioneel) — context of afspraken',
  defaultCategoryId,
  submitLabel = 'Toevoegen',
  onSubmit,
  onCancel,
  tone = 'rose',
}: {
  label: string
  placeholder: string
  extraPlaceholder?: string
  withDate?: boolean
  withCategory?: boolean
  /** Extra tekstvak voor toelichting/context */
  withNote?: boolean
  notePlaceholder?: string
  defaultCategoryId?: string
  submitLabel?: string
  onSubmit: (v: QuickFormValues) => void
  onCancel: () => void
  tone?: 'rose' | 'plum'
}) {
  const { categories } = useStore()
  const cats = categories.filter((c) => !c.fixed)
  const [title, setTitle] = useState('')
  const [extra, setExtra] = useState('')
  const [date, setDate] = useState('')
  const [note, setNote] = useState('')
  const [categoryId, setCategoryId] = useState(defaultCategoryId ?? cats[0]?.id ?? 'c-overig')

  const submit = () => {
    const t = title.trim()
    if (!t) return
    onSubmit({ title: t, extra: extra.trim(), date, categoryId: withCategory ? categoryId : undefined, note: withNote ? note.trim() : '' })
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -6, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -4, scale: 0.98 }}
      transition={{ duration: 0.18, ease: EASE }}
      className={`mx-3 my-2 rounded-xl border bg-surface p-3 shadow-lift ${tone === 'plum' ? 'border-plum/30' : 'border-rose/30'}`}
    >
      <div className="mb-2 flex items-center justify-between">
        <p className={`text-xs font-bold ${tone === 'plum' ? 'text-plum' : 'text-rose-deep'}`}>{label}</p>
        <button onClick={onCancel} className="cursor-pointer rounded-md p-1 text-ink-faint hover:bg-ground-deep" title="Sluiten">
          <X className="size-3.5" />
        </button>
      </div>
      <input
        autoFocus
        className={inputCls}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') submit()
          if (e.key === 'Escape') onCancel()
        }}
        placeholder={placeholder}
      />
      {(extraPlaceholder || withDate) && (
        <div className="mt-2 flex gap-2">
          {extraPlaceholder && (
            <input
              className={`${inputCls} py-2`}
              value={extra}
              onChange={(e) => setExtra(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
              placeholder={extraPlaceholder}
            />
          )}
          {withDate && (
            <div className="w-40 shrink-0"><DateField value={date || undefined} onChange={(v) => setDate(v ?? '')} placeholder="Deadline" /></div>
          )}
        </div>
      )}
      {withNote && (
        <textarea
          className={`${inputCls} mt-2 min-h-[4.5rem] resize-none py-2 leading-relaxed`}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          onKeyDown={(e) => {
            // Enter = nieuwe regel; ⌘/Ctrl+Enter = opslaan
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); submit() }
            if (e.key === 'Escape') onCancel()
          }}
          placeholder={notePlaceholder}
          rows={2}
        />
      )}
      {withCategory && (
        <div className="mt-2"><SelectField value={categoryId} options={cats.map((c) => ({ id: c.id, label: c.name }))} onChange={setCategoryId} /></div>
      )}
      <div className="mt-2.5 flex justify-end gap-1">
        <button className={btnGhost} onClick={onCancel}>Annuleren</button>
        <button className={`${btnPrimary} px-4 py-2 ${tone === 'plum' ? 'bg-plum hover:bg-plum-deep' : ''}`} onClick={submit} disabled={!title.trim()}>
          {submitLabel}
        </button>
      </div>
    </motion.div>
  )
}
