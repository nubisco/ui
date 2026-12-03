import type { IHumanInputComponent, IWithMessages } from '@/types/Props.d'
import type { IOption } from '@/types/Option'

interface IColorPickerProps extends IHumanInputComponent, IWithMessages {
  /** The colour, as `#rrggbb` in lowercase, or `null`. Use it as `v-model`. */
  modelValue?: string | null
  /**
   * The field's label. It also names the palette button ("Choose primary
   * color") and the popover.
   */
  label?: string
  /** Placeholder shown while the field is empty. */
  placeholder?: string
  /** Field size, as on `NbTextInput`. The panel in the popover is always `sm`. */
  size?: 'xs' | 'sm' | 'md' | 'lg'
  /** Presets shown in the panel. See `NbColorPanel`. */
  swatches?: string[] | IOption[]
  /** Free choice (sliders and hex) in the panel. On by default. */
  custom?: boolean
  /**
   * Allows no colour: an empty field sets `null`, and the panel offers "No
   * color".
   */
  nullable?: boolean
  /** Shows the value, and opens nothing. */
  readonly?: boolean
}

export type { IColorPickerProps }
