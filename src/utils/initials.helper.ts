/**
 * Up to two letters that stand for a person when there is no picture.
 *
 * First and last word of the name when there is one ("Ana Maria Costa" is
 * "AC"), otherwise the first two characters of the email's local part. Shared by
 * NbAvatar and NbUserMenu so a person reads the same everywhere.
 */
export function initialsOf(entity: {
  name?: string | null
  email?: string | null
}): string {
  const name = entity.name?.trim()
  if (name) {
    const parts = name.split(/\s+/)
    const first = parts[0]?.[0] ?? ''
    const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : ''
    return (first + last).toUpperCase()
  }
  return (entity.email?.trim().split('@')[0] ?? '').slice(0, 2).toUpperCase()
}

type TSegmenter = new () => {
  segment(text: string): Iterable<{ segment: string }>
}

/** The first grapheme, so an accented or non-Latin initial is not cut in half. */
function firstGrapheme(text: string): string {
  const Segmenter = (Intl as unknown as { Segmenter?: TSegmenter }).Segmenter
  if (Segmenter) {
    for (const { segment } of new Segmenter().segment(text)) return segment
    return ''
  }
  return Array.from(text)[0] ?? ''
}

/**
 * Up to two letters that stand for an app when it has no icon: the first
 * letter of each of the name's first two words ("Nubisco Acta" is "NA",
 * "Accord" is "A"). The rule NbSidebarBrand's monogram follows, so a product
 * reads the same in its own sidebar and in another product's list.
 */
export function appInitialsOf(name?: string | null): string {
  return (name?.trim() ?? '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(firstGrapheme)
    .join('')
    .toLocaleUpperCase()
}
