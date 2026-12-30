import type { THeadingLevel } from './Panel.d'

export interface IEntryCardProps {
  /**
   * The product this door belongs to. Shown beside its icon at the top of the
   * card, so the person knows whose page they are on before reading the
   * question. Leave it out, with `productIcon`, for a card with no lockup, or
   * fill the `lockup` slot for a product with a wordmark of its own.
   */
  productName?: string
  /** The product's icon URL. Without one the lockup shows the product's initials. */
  productIcon?: string | null
  /** What the card asks or says, as its one heading. */
  title?: string
  /** One or two plain sentences under the title. The `description` slot replaces it. */
  description?: string
  /** The heading element for `title`. Default `h1`: the card is usually the page. */
  headingLevel?: THeadingLevel
  /**
   * Lay the card out as the whole page: centred across, a little below the
   * top, on the page background. Off, the card is only a card and sits
   * wherever it is placed.
   */
  page?: boolean
}
