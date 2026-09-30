import { useState } from 'react'

export const LOGO_SRC = '/zorgbalans-logo.svg'
export const CREDITS = 'Daan Bakker & Nick Hollenberg'

/** Zorgbalans-logo; zolang het bestand er niet is, de oude V-tegel. */
export function BrandMark({ className = 'size-9' }: { className?: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return <span className={`grid shrink-0 place-items-center rounded-lg bg-rose text-base font-extrabold text-white shadow-lift ${className}`}>V</span>
  }
  return <img src={LOGO_SRC} alt="Zorgbalans" className={`shrink-0 object-contain ${className}`} onError={() => setFailed(true)} draggable={false} />
}

/** Kleine creditregel. */
export function Credits({ className = '' }: { className?: string }) {
  return <p className={`text-[0.6875rem] text-ink-faint/80 ${className}`}>Ontwikkeld door {CREDITS}</p>
}

/** Logo als PNG-dataURL voor de PDF (react-pdf leest geen SVG-bestanden). */
export async function logoPngDataUrl(size = 240): Promise<string | null> {
  try {
    const img = new Image()
    img.src = LOGO_SRC
    await img.decode()
    const c = document.createElement('canvas')
    c.width = size; c.height = size
    const ctx = c.getContext('2d')
    if (!ctx) return null
    ctx.drawImage(img, 0, 0, size, size)
    return c.toDataURL('image/png')
  } catch {
    return null
  }
}
