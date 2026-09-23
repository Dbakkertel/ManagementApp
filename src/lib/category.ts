/** Kleur per categorie: één gedempte tint per onderwerp, overal hetzelfde. */

/** Zachte vulling voor chips en tegels. */
export function tint(hex: string, pct = 13): string {
  return `color-mix(in srgb, ${hex} ${pct}%, white)`
}
/** Lichtere variant voor donkere vlakken (presentatie). */
export function onDark(hex: string, pct = 52): string {
  return `color-mix(in srgb, ${hex} ${pct}%, white)`
}
