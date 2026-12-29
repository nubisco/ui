import { IHumanInputComponent, IWithLabel } from '@/types/Props.d'

interface ICheckboxProps extends IHumanInputComponent, IWithLabel {
  modelValue?: boolean
  /** Shows a dash instead of a tick — used for "select all" rows where some children are checked. */
  indeterminate?: boolean
  /**
   * A line of help under the label, for a choice whose consequence the label
   * alone does not carry. It describes the checkbox to assistive technology
   * and is not part of its name. Shown only with a `label`.
   */
  helper?: string
}

export { ICheckboxProps }
