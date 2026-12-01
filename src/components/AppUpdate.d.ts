import type { IAppUpdateRouter } from '@/composables/useAppUpdate.composable'

/** Where the "new version available" notice sits. */
export type TAppUpdatePlacement = 'bottom-start' | 'bottom-end'

export interface IAppUpdateProps {
  /**
   * The product's name, as the person knows it: "A new version of Acta is
   * available". Never hardcoded in the library. Leave it out for a generic
   * sentence.
   */
  product?: string
  /**
   * The app's router. Lets a stale tab that fails to open a page refresh
   * straight into that page.
   */
  router?: IAppUpdateRouter
  /** Milliseconds between version checks while the tab is visible. */
  interval?: number
  /**
   * Default `bottom-end`, clear of the rail's account menu. It sits one layer
   * below `NbToaster`, so a toast passes over it.
   */
  placement?: TAppUpdatePlacement
}
