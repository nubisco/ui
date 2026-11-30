export type TAppIconSize = 'xs' | 'sm' | 'md' | 'lg'

export interface IAppIconProps {
  /** The app's name. Gives the initials and the accessible name. */
  name?: string | null
  /**
   * Icon or logo URL. Absent, empty, or failing to load all show initials, so
   * an app whose logo host stops answering degrades instead of breaking.
   */
  src?: string | null
  /**
   * `xs` (20), `sm` (24), `md` (28) or `lg` (40) pixels, the same scale as
   * NbAvatar, or any number of pixels for a size the scale does not carry. A
   * number sizes the tile and scales the initials with it. Default `md` (28).
   */
  size?: TAppIconSize | number
  /**
   * Background of the initials. Any CSS colour, including a token. Unset, it
   * is the theme's primary colour. The icon covers it, so it only shows when
   * initials do.
   */
  background?: string
  /**
   * Colour of the initials. Set it alongside a `background` light enough that
   * the default foreground would not read against it.
   */
  color?: string
  /**
   * Hide it from assistive technology. Set it when the app's name is already
   * shown beside the icon, so the app is not announced twice.
   */
  decorative?: boolean
}
