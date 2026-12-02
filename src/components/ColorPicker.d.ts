import {
  IHumanInputComponent,
  IWithLabel,
  IWithMessages,
} from '@/types/Props.d'

interface IColorPickerProps
  extends IHumanInputComponent, IWithLabel, IWithMessages {
  /** The colour, as `#rrggbb`. Three-digit hex is accepted and widened. */
  modelValue?: string | null
  /**
   * Preset colours offered as one-click swatches under the sliders. Any value
   * that is not a hex colour is skipped. None by default.
   */
  swatches?: string[]
}

export { IColorPickerProps }
