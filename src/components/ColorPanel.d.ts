import type { IDefaultProps, IWithLabel } from '@/types/Props.d'
import type { IOption } from '@/types/Option'

/** The panel's density. `sm` is for popovers, menus and inspectors. */
type TColorPanelSize = 'sm' | 'md'

interface IColorPanelProps extends IDefaultProps, IWithLabel {
  /**
   * The colour, as `#rrggbb` in lowercase, or `null` for no colour. Use it as
   * `v-model`. A value in another form (`#ABC`) is read and normalised the
   * next time the panel commits.
   */
  modelValue?: string | null
  /**
   * Presets, shown first as a row of swatches. A string is a hex colour. An
   * option takes its colour from `color`, else from `value`, and its name
   * from `label` ("Blue"). A preset that is not a hex colour is left out.
   */
  swatches?: string[] | IOption[]
  /**
   * Free choice: the hue, saturation and lightness sliders and the hex field.
   * `false` leaves the presets only. On by default.
   */
  custom?: boolean
  /** Offers "No color" as the first swatch, which sets the value to `null`. */
  nullable?: boolean
  /**
   * `md` (the default) gives each slider its number input and bounds. `sm`
   * drops both and uses the small field, for a popover, a menu or an
   * inspector.
   */
  size?: TColorPanelSize
  /** Prevents any change and dims the controls. */
  disabled?: boolean
  /** Shows the value and the controls, and changes nothing. */
  readonly?: boolean
}

export type { IColorPanelProps, TColorPanelSize }
