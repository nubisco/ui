interface IUserMenuUser {
  email: string
  name?: string | null
  /**
   * An avatar image URL, such as the platform's OIDC `picture` claim. Optional:
   * without it, or if the image fails to load (a replaced avatar's old URL may
   * 404), the trigger shows initials exactly as before.
   */
  picture?: string | null
}

/**
 * `'avatar'` is the round initials button, the long-standing trigger.
 * `'identity'` is a labelled row (avatar, name and email) for an expanded
 * rail, where a bare avatar sits out of line with the labelled items above it;
 * in a collapsed rail it renders as the avatar alone.
 */
type TUserMenuTrigger = 'avatar' | 'identity'

interface IUserMenuAccount {
  /** Stable identifier for the account (e.g. the platform `sub`). */
  id: string
  email: string
  name?: string | null
  /** Marks the account the product is currently running as. */
  current?: boolean
  /** Whether the row offers "sign this account out of this browser". */
  removable?: boolean
}

type TUserMenuPlacement = 'right-end' | 'top-start'

/**
 * How the menu names who holds the session (Accord by Nubisco).
 *
 * A union rather than a boolean because a third mode, `'hub'` (the same
 * lockup, but a real link to the Accord product page), lands once
 * that page exists.
 */
type TUserMenuBrand = 'footer' | 'none'

/**
 * A sign-out wider than this product's own session.
 *
 * `'identity'` signs this account out everywhere: every product it is signed
 * in to, on every device. `'everyone'` signs every account out of this
 * browser. "Sign out" itself (this product only) is always there and is not
 * one of these.
 */
type TUserMenuSignOutScope = 'identity' | 'everyone'

interface IUserMenuProps {
  /** The identity the product is signed in as (header of the menu). */
  user: IUserMenuUser
  /**
   * Other identities signed in on this browser, rendered as an inline switch
   * list. Omit (or pass empty) when the product cannot enumerate them.
   */
  accounts?: IUserMenuAccount[]
  /**
   * True when the product could not determine the browser's identities (e.g.
   * the identities endpoint was unreachable). Renders a generic
   * "Switch account" action instead of an inline list, so the identity
   * provider can show its own chooser.
   */
  accountsUnknown?: boolean
  /** Hide the whole switch/add section for single-account products. */
  showAccountActions?: boolean
  /** Hide the Profile entry when the product has no profile page. */
  showProfile?: boolean
  /**
   * The Accord lockup at the foot of the panel. `'footer'` renders a
   * non-interactive signature; `'none'` renders nothing, for white-label
   * deployments and for hosts that are not Nubisco products.
   */
  brand?: TUserMenuBrand
  /** Where the panel opens relative to the trigger. */
  placement?: TUserMenuPlacement
  /**
   * How the trigger is drawn. Defaults to `'avatar'`, unchanged. Opt into
   * `'identity'` in a rail that can be expanded: it follows the rail, showing
   * the person's name when expanded and only the avatar when collapsed.
   */
  trigger?: TUserMenuTrigger
  /**
   * Show the built-in Appearance section (Light, Dark, Match my system), bound
   * to `useTheme()`. Theme is a personal setting, so every product offers it
   * here rather than building its own block in the default slot. Call
   * `configureTheme({ storageKey })` at start-up to namespace the stored value.
   * @default false
   */
  showTheme?: boolean
  /**
   * A short label for someone signed in with elevated powers, such as
   * "Operator" or "Admin". Rings the avatar in the warning colour, shows the
   * label in the menu header, and adds it to the trigger's accessible name.
   * Leave it unset for everyone else.
   */
  roleBadge?: string
  /**
   * The wider sign-outs this product supports, shown under "Sign out" in a
   * fixed order (`'identity'`, then `'everyone'`) whatever order they are
   * given in. Choosing one emits `sign-out-scope` with the scope. Leave it
   * unset and the menu renders exactly as it did before this prop existed.
   */
  signOutScopes?: TUserMenuSignOutScope[]
  disabled?: boolean
}

export {
  IUserMenuUser,
  IUserMenuAccount,
  TUserMenuPlacement,
  TUserMenuBrand,
  TUserMenuSignOutScope,
  TUserMenuTrigger,
  IUserMenuProps,
}
