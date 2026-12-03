import {
  IHumanInputComponent,
  IWithLabel,
  IWithMessages,
  IWithFieldAppearance,
} from '@/types/Props.d'

interface ISliderProps
  extends
    IHumanInputComponent,
    IWithLabel,
    IWithMessages,
    IWithFieldAppearance {
  modelValue?: number | [number, number] | null
  min?: number
  max?: number
  step?: number
  /** Enables a two-handle range selector instead of a single-value slider. */
  range?: boolean
  /** Shows a `NbNumberInput` alongside the track for direct value entry. */
  showInput?: boolean
  /**
   * Whether the min and max are printed either side of the track.
   *
   * They flank the track rather than sitting beneath its ends, so the track's
   * ends are the component's ends and a slider lines up with the controls
   * beside it. Turn them off on a dense row where the bounds are obvious.
   */
  showBounds?: boolean
  /**
   * A CSS background painted on the track, such as a gradient.
   *
   * For a slider whose scale is itself a picture: a hue, an opacity, a
   * temperature. The track grows from 2px to 8px so the background can be
   * read, it takes a 1px outline in `--nb-c-border-strong` so it holds 3:1
   * on any plane, and the filled segment is left out, because the background
   * already shows where the value sits. Unset, the track is drawn as before.
   */
  trackFill?: string
  /**
   * Turns a value into the words a screen reader says for it, and fills
   * `aria-valuetext` with them ("40 percent", "12 degrees"). In range mode it
   * names each handle's value. Unset, no `aria-valuetext` is rendered and the
   * bare number is read, as before.
   */
  valueText?: (value: number) => string
}

type TActiveHandle = 'low' | 'high' | null

export { ISliderProps, TActiveHandle }
