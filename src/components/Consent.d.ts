import type { TIconSource } from '@/types/Glyph.d'

/**
 * Where the request stands. `consent` asks the question, `loading` is the
 * moment before the request has been checked, `invalid` is a request that
 * cannot continue, and `signed-out` is a person who must sign in before they
 * can decide.
 */
export type TConsentState = 'consent' | 'loading' | 'invalid' | 'signed-out'

/** One thing the application will be able to do, as a line of the list. */
export interface IConsentPermission {
  /** The permission, as a short sentence starting with a verb. */
  label: string
  /** An icon that tells the lines apart at a glance. */
  icon?: TIconSource
}

/** Access the person may add to the request, off unless they tick it. */
export interface IConsentOption {
  /** What comes back in `selected` when it is ticked. */
  id: string
  /** The choice, as the checkbox's label. */
  label: string
  /** What ticking it allows, in one line under the label. */
  helper?: string
  /** Shown as a warning once it is ticked: the consequence in a few words. */
  warningTitle?: string
  /** The sentence after `warningTitle`. */
  warning?: string
}

export interface IConsentProps {
  /** Where the request stands. Default `consent`. */
  state?: TConsentState
  /** The application asking to connect, as the person knows it. */
  clientName: string
  /** The product being connected to, named in the lockup and the title. */
  productName?: string
  /** The product's icon URL. */
  productIcon?: string | null
  /** Who is signed in: an email address or a handle. */
  account?: string
  /** What the application will be able to do, one line each. */
  permissions?: Array<string | IConsentPermission>
  /** Access the person may add, each a checkbox that starts unticked. */
  options?: IConsentOption[]
  /** The ids of the ticked options (`v-model:selected`). */
  selected?: string[]
  /** The host the browser goes back to afterwards, as proof of where the answer lands. */
  returnHost?: string
  /** How to undo it later, as one sentence: "You can disconnect it from Settings at any time." */
  revokeHint?: string
  /** Why an `invalid` request cannot continue. Falls back to the catalogue's `consentInvalidReason`. */
  reason?: string
  /** Lay it out as the whole page. See `NbEntryCard`. */
  page?: boolean
  /** The approving button. Falls back to the catalogue's `consentConnect` ("Connect"). */
  connectLabel?: string
  /** The refusing button. Falls back to the catalogue's `consentCancel` ("Cancel"). */
  cancelLabel?: string
  /** Disables both answers while the decision is being sent. */
  busy?: boolean
}
