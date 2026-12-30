import { ref, type App, type Component } from 'vue'
import directives from './directives/index'
import { NbCommandPalettePlugin } from './plugins/commandPalette'
import {
  NB_BUTTON_DEFAULTS,
  type IButtonDefaults,
} from './components/Button.context'
import { NB_HYDRATION } from './composables/useTeleportReady.composable'

export interface INubiscoUIOptions {
  /**
   * Components to register globally. Normally you want none of these: the
   * bundler plugin (`@nubisco/ui/vite`) resolves `<NbButton>` to an import at
   * compile time, so the app links only what its templates actually use.
   *
   * Pass a map when you want specific components available by name anyway,
   * for instance for templates compiled at runtime:
   *
   * ```ts
   * import NbButton from '@nubisco/ui/components/Button'
   * app.use(NubiscoUI, { components: { NbButton } })
   * ```
   *
   * To register everything, use the escape hatch entry instead:
   * `import NubiscoUI from '@nubisco/ui/all'`.
   */
  components?: Record<string, Component>
  /**
   * Defaults for every NbButton in the app. `{ align: 'center' }` centres the
   * label of every labelled button, for a website. A button's own `align`
   * still wins. Omitted, buttons follow the Carbon anatomy (label at the start).
   */
  button?: IButtonDefaults
  /**
   * The app is rendered on the server (SSR or prerendering) and hydrated in
   * the browser. Teleports (Modal, Select, Menu and the other overlays) then
   * render in place until the app has hydrated, so the browser finds exactly
   * the markup the server sent. Leave it off for an app that only renders in
   * the browser: nothing changes there. See useTeleportReady.composable.ts.
   */
  ssr?: boolean
}

/**
 * The app-level plugin: directives, the command palette, and anything else
 * that is genuinely global.
 *
 * It deliberately does *not* register components. Global registration is what
 * made the library impossible to tree-shake: `app.use()` is reachable from
 * every app, so a static reference to the full component map inside `install`
 * pins all 85 components (and, before this change, the whole icon catalogue)
 * into every bundle. Component resolution now happens at compile time.
 */
export default {
  install(app: App, options: INubiscoUIOptions = {}) {
    if (options.components) {
      for (const [name, component] of Object.entries(options.components)) {
        app.component(name, component)
      }
    }
    app.provide(NB_BUTTON_DEFAULTS, { ...options.button })
    if (options.ssr) {
      // Pending until mount() returns: on the server it never does, and in the
      // browser mount() is the hydration. Overlays created after it teleport
      // at once.
      const pending = ref(true)
      app.provide(NB_HYDRATION, { pending })
      const mount = app.mount.bind(app)
      app.mount = ((...args: Parameters<App['mount']>) => {
        const instance = mount(...args)
        pending.value = false
        return instance
      }) as App['mount']
    }
    app.use(directives)
    app.use(NbCommandPalettePlugin)
  },
}

export { registerIcons, unregisterIcon } from './composables/iconRegistry'
export type {
  TCustomIcon,
  ICustomIconWeights,
} from './composables/iconRegistry'
export {
  registerFlags,
  unregisterFlag,
  getRegisteredFlag,
} from './composables/flagRegistry'
export type { TCustomFlag } from './composables/flagRegistry'
export {
  hasCatalog,
  catalogNames,
  pickWeight,
} from './composables/glyphCatalog.composable'
export type {
  TGlyphKind,
  TGlyphLoader,
} from './composables/glyphCatalog.composable'

// Named exports for tree-shakeable individual imports
export { default as NbAccordion } from './components/Accordion.vue'
export { default as NbAccordionItem } from './components/AccordionItem.vue'
export type {
  IAccordionProps,
  IAccordionItemProps,
  TAccordionAlign,
  TAccordionSize,
} from './components/Accordion.d'
export { default as NbActionGroup } from './components/ActionGroup.vue'
export type {
  IActionGroupItem,
  IActionGroupProps,
  TActionGroupOverflow,
} from './components/ActionGroup.d'
export { default as NbCard } from './components/Card.vue'
export { default as NbCardGrid } from './components/CardGrid.vue'
export type { ICardProps, ICardGridProps } from './components/CardGrid.d'
export { default as NbCopyButton } from './components/CopyButton.vue'
export type { ICopyButtonProps } from './components/CopyButton.d'
export { default as NbChatThread } from './components/ChatThread.vue'
export type { IChatThreadProps } from './components/ChatThread.d'
export { default as NbChatMessage } from './components/ChatMessage.vue'
export type { IChatMessageProps } from './components/ChatMessage.d'
export { default as NbLogView } from './components/LogView.vue'
export type { ILogLine, ILogViewProps, TLogLevel } from './components/LogView.d'
export { default as NbBackToTop } from './components/BackToTop.vue'
export type { IBackToTopProps } from './components/BackToTop.d'
export { default as NbAiProvider } from './components/AiProvider.vue'
export type {
  IAiProviderProps,
  IAiProviderOption,
  IAiModelOption,
} from './components/AiProvider.d'
export { default as NbAiUsage } from './components/AiUsage.vue'
export type { IAiUsageProps } from './components/AiUsage.d'
export { default as NbAppIcon } from './components/AppIcon.vue'
export type { IAppIconProps, TAppIconSize } from './components/AppIcon.d'
export { default as NbBriefing } from './components/Briefing.vue'
export type { IBriefingProps } from './components/Briefing.d'
export { default as NbBriefingDestination } from './components/BriefingDestination.vue'
export type { IBriefingDestinationProps } from './components/BriefingDestination.d'
export { default as NbDefinitionList } from './components/DefinitionList.vue'
export { default as NbDefinitionListItem } from './components/DefinitionListItem.vue'
export type {
  IDefinitionListProps,
  IDefinitionListItemProps,
  IDefinitionListItem,
  TDefinitionListLayout,
} from './components/DefinitionList.d'
export { default as NbPageLayout } from './components/PageLayout.vue'
export type {
  IPageLayoutProps,
  TPageLayoutStack,
} from './components/PageLayout.d'
export { default as NbPageHeader } from './components/PageHeader.vue'
export type { IPageHeaderProps } from './components/PageHeader.d'
export { default as NbStructuredList } from './components/StructuredList.vue'
export type {
  IStructuredListProps,
  IStructuredListColumn,
} from './components/StructuredList.d'
export { default as NbContainedList } from './components/ContainedList.vue'
export type {
  IContainedListProps,
  IContainedListItemProps,
  TContainedListSize,
} from './components/ContainedList.d'
export { default as NbContainedListItem } from './components/ContainedListItem.vue'
export { default as NbEmptyState } from './components/EmptyState.vue'
export type {
  IEmptyStateProps,
  TEmptyStateKind,
  TEmptyStateSize,
} from './components/EmptyState.d'
export { default as NbReorderList } from './components/ReorderList.vue'
export type {
  IReorderListProps,
  IReorderEvent,
} from './components/ReorderList.d'
export { default as NbBatchActions } from './components/BatchActions.vue'
export type {
  IBatchActionsProps,
  TBatchActionsVariant,
} from './components/BatchActions.d'
export { default as NbBoard } from './components/Board.vue'
export type {
  IBoardColumn,
  IBoardLane,
  IBoardItem,
  IBoardMoveEvent,
  IBoardMoveManyEvent,
  IBoardNestEvent,
  IBoardColumnMoveEvent,
  IBoardProps,
} from './components/Board.d'
export { default as NbBreadcrumbs } from './components/Breadcrumbs.vue'
export type {
  IBreadcrumbItem,
  IBreadcrumbOption,
} from './components/Breadcrumbs.d'
export { default as NbCalendar } from './components/Calendar.vue'
export type { ICalendarEvent, ICalendarProps } from './components/Calendar.d'
export { default as NbAvatar } from './components/Avatar.vue'
export type { IAvatarProps, TAvatarSize } from './components/Avatar.d'
export { default as NbBadge } from './components/Badge.vue'
export type { IBadgeProps } from './components/Badge.d'
export { EBadgeVariant, EBadgeSize } from './components/Badge.d'
export { default as NbBanner } from './components/Banner.vue'
export type { IBannerProps } from './components/Banner.d'
export { EBannerStatus, EBannerVariant } from './components/Banner.d'
export { default as NbBarChart } from './components/Charts/BarChart.vue'
export type {
  IBarChartProps,
  TBarOrientation,
} from './components/Charts/BarChart.d'
// The data and selection shapes the whole chart family speaks. A consumer
// typing a `@select` handler needs these, so they are part of the entry rather
// than reachable only through a deep import.
export type {
  TChartScalar,
  IChartPoint,
  IChartSeries,
  ICategoricalDatum,
  IChartCommonProps,
  TChartValueFormatter,
  IChartSeriesSelection,
  IChartCategoricalSelection,
  TChartSelection,
} from './components/Charts/shared/types.d'
export { default as NbButton } from './components/Button.vue'
export type { IButtonProps, TButtonSize } from './components/Button.d'
export { EButtonType } from './components/Button.d'
export type { TButtonVariant } from './components/Button.d'
export type { TButtonAlign, IButtonDefaults } from './components/Button.context'
export { NB_BUTTON_DEFAULTS } from './components/Button.context'
export {
  NB_HYDRATION,
  useTeleportReady,
  type INbHydration,
} from './composables/useTeleportReady.composable'
export { default as NbButtonSet } from './components/ButtonSet.vue'
export type {
  IButtonSetProps,
  TButtonSetStack,
  TButtonSetAlign,
} from './components/ButtonSet.d'
export { default as NbCloseButton } from './components/CloseButton.vue'
export type {
  ICloseButtonProps,
  TCloseButtonSize,
} from './components/CloseButton.d'
export { default as NbDatePicker } from './components/DatePicker.vue'
export type { IDatePickerProps } from './components/DatePicker.d'
export { default as NbNubiscoMark } from './components/NubiscoMark.vue'
export { default as NbNubiscoPlatformMark } from './components/NubiscoPlatformMark.vue'
export type { INubiscoMarkProps } from './components/NubiscoMark.d'
export { default as NbUserMenu } from './components/UserMenu.vue'
export type {
  IUserMenuProps,
  IUserMenuUser,
  IUserMenuAccount,
  TUserMenuPlacement,
  TUserMenuBrand,
  TUserMenuSignOutScope,
  TUserMenuTrigger,
} from './components/UserMenu.d'
export { default as NbVideo } from './components/Video.vue'
export type { IVideoProps } from './components/Video.d'
export { default as NbCheckbox } from './components/Checkbox.vue'
export type { ICheckboxProps } from './components/Checkbox.d'
export { default as NbCheckboxGroup } from './components/CheckboxGroup.vue'
export type { ICheckboxGroupProps } from './components/CheckboxGroup.d'
export { ECheckboxGroupDirection } from './components/CheckboxGroup.d'
export { default as NbChipGroup } from './components/ChipGroup.vue'
export type { IChipGroupItem, IChipGroupProps } from './components/ChipGroup.d'
export { default as NbSwitch } from './components/Switch.vue'
export type { ISwitchProps } from './components/Switch.d'
export { ESwitchSize, ESwitchVariant } from './components/Switch.d'
export { default as NbColorPanel } from './components/ColorPanel.vue'
export type {
  IColorPanelProps,
  TColorPanelSize,
} from './components/ColorPanel.d'
export { default as NbColorPicker } from './components/ColorPicker.vue'
export type { IColorPickerProps } from './components/ColorPicker.d'
export { default as NbColorStrip } from './components/ColorStrip.vue'
export type { IColorStripProps, IOption } from './components/ColorStrip.d'
export { default as NbDataTable } from './components/DataTable.vue'
export type {
  IDataTableColumn,
  IDataTableProps,
  IDataTableSortState,
  IDataTableEmits,
  TColumnAlign,
  TSortDirection,
  TDataTableSelectable,
  TDataTableSize,
  TRowKey,
} from './components/DataTable.d'
export { default as NbPagination } from './components/Pagination.vue'
export type {
  IPaginationProps,
  IPaginationEmits,
} from './components/Pagination.d'
export { default as NbFlag } from './components/Flag.vue'
export type { ESizePixel, IFlagProps } from './components/Flag.d'
export type { TFlagSource } from './components/Flag.d'
export { default as NbFloatingToolbar } from './components/FloatingToolbar.vue'
export { default as NbContentSwitcher } from './components/ContentSwitcher.vue'
export type {
  IContentSwitcherItem,
  IContentSwitcherProps,
} from './components/ContentSwitcher.d'
export { default as NbToolbar } from './components/Toolbar.vue'
export type { IToolbarProps, TToolbarSize } from './components/Toolbar.d'
export type {
  IFloatingToolbarProps,
  IFloatingToolbarVirtualAnchor,
  TFloatingToolbarAnchor,
  TFloatingToolbarOrientation,
  TFloatingToolbarPlacement,
} from './components/FloatingToolbar.d'
export type { TFloatingToolbarDock } from './components/FloatingToolbar.d'
export { default as NbDragHandle } from './components/DragHandle.vue'
export type {
  IDragHandleEvent,
  IDragHandleProps,
  TDragHandleAxis,
  TDragHandleDirection,
  TDragHandleVia,
} from './components/DragHandle.d'
export { default as NbGanttChart } from './components/Charts/GanttChart.vue'
export type {
  IGanttTask,
  IGanttDependency,
  IGanttGroup,
  IGanttChartProps,
  TGanttTaskStatus,
  TGanttTimeScale,
  TDependencyType,
} from './components/Charts/GanttChart.d'
export { default as NbGrid } from './components/Grid.vue'
export type {
  TBreakpoint,
  TGridType,
  TGridTypeResponsive,
  TGridTypeFn,
  TGridTypeInput,
  TGridAlign,
  TGridAlignResponsive,
  TGridAlignFn,
  TGridAlignInput,
  TGridJustify,
  TGridJustifyResponsive,
  TGridJustifyFn,
  TGridJustifyInput,
  TGridWrap,
  TGridWrapResponsive,
  TGridWrapFn,
  TGridWrapInput,
  TGapSize,
  TGridGap,
  TGridGapFn,
  TGridGapInput,
  TGridColumns,
  TGridColumnsResponsive,
  TGridColumnsFn,
  TGridColumnsInput,
  TGridFraction,
  TGridSpan,
  TGridShift,
  TGridShiftResponsive,
  TGridShiftFn,
  TGridShiftInput,
  TGridVisibleResponsive,
  TGridVisibleFn,
  TGridVisibleInput,
  TBooleanResponsive,
  TGridMode,
  TGridRatio,
  TClassCollection,
  IHandlerContext,
  IGridProps,
} from './components/Grid.d'
export { default as NbIcon } from './components/Icon.vue'
export type { IIconProps } from './components/Icon.d'
export {
  EAnimation,
  EAnimationMode,
  EWeight,
  EIconSize,
} from './components/Icon.d'
export type { TIconSource, TIconSize } from './components/Icon.d'
export { default as NbInfoHint } from './components/InfoHint.vue'
export type {
  IInfoHintProps,
  TInfoHintPlacement,
} from './components/InfoHint.d'
export { default as NbJsonTree } from './components/JsonTree.vue'
export type {
  TJsonPrimitive,
  TJsonValue,
  IJsonObject,
  TJsonArray,
  IJsonTreeProps,
} from './components/JsonTree.d'
export { EJsonNodeKind } from './components/JsonTree.d'
export { default as NbInterpolationChart } from './components/Charts/InterpolationChart.vue'
export type {
  IInterpolationPoint,
  IInterpolationChartProps,
} from './components/Charts/InterpolationChart.d'
export { default as NbLineChart } from './components/Charts/LineChart.vue'
export type {
  ILineChartProps,
  TLineCurve,
} from './components/Charts/LineChart.d'
export { default as NbLabel } from './components/Label.vue'
export type { ILabelProps } from './components/Label.d'
export { ELabelSize } from './components/Label.d'
export { default as NbField } from './components/Field.vue'
export type { IFieldProps } from './components/Field.d'
export { default as NbMenu } from './components/Menu.vue'
export { default as NbMenuBar } from './components/MenuBar.vue'
export { default as NbMenuBarItem } from './components/MenuBarItem.vue'
export { default as NbMenuItem } from './components/MenuItem.vue'
export { default as NbMenuDivider } from './components/MenuDivider.vue'
export { default as NbSubmenu } from './components/Submenu.vue'
export { default as NbCommandPalette } from './components/CommandPalette.vue'
export type {
  IMenuProps,
  IMenuItemProps,
  ISubmenuProps,
  IMenuBarProps,
  TMenuItemSize,
  TMenuAlign,
} from './components/Menu.d'
export type { IMenuContext } from './components/Menu.d'
export { default as NbOverflowMenu } from './components/OverflowMenu.vue'
export type { IOverflowMenuProps } from './components/OverflowMenu.d'
export type {
  ICommand,
  ICommandPaletteProps,
  ICommandPaletteState,
  TCommandSuggester,
} from './components/CommandPalette.d'
export { default as NbMessage } from './components/Message.vue'
export type { IMessageProps } from './components/Message.d'
export { EMessageVariant } from './components/Message.d'
export { default as NbModal } from './components/Modal.vue'
export type { IModalProps, TModalSize } from './components/Modal.d'
export type { TModalRole } from './components/Modal.d'
export { default as NbConfirm } from './components/Confirm.vue'
export { default as NbConsent } from './components/Consent.vue'
export type {
  IConsentOption,
  IConsentPermission,
  IConsentProps,
  TConsentState,
} from './components/Consent.d'
export { default as NbEntryCard } from './components/EntryCard.vue'
export type { IEntryCardProps } from './components/EntryCard.d'
export type {
  IConfirmProps,
  IConfirmOptions,
  TConfirmTone,
} from './components/Confirm.d'
export {
  registerConfirmFloatingSelector,
  CONFIRM_LEAVE_MS,
} from './components/Confirm.env'
export { default as NbLayer } from './components/Layer.vue'
export type { ILayerProps } from './components/Layer.d'
export { default as NbPanel } from './components/Panel.vue'
export type { IPanelProps, THeadingLevel } from './components/Panel.d'
export { default as NbPieChart } from './components/Charts/PieChart.vue'
export type { IPieChartProps } from './components/Charts/PieChart.d'
export { default as NbPopover } from './components/Popover.vue'
export type {
  IPopoverProps,
  IPopoverTriggerSlotProps,
  TPopoverAlign,
  TPopoverPlacement,
} from './components/Popover.d'
export { default as NbShell } from './components/Shell.vue'
export type {
  IShellProps,
  TInspectorSize,
  TSidebarVariant,
  TShellTopbar,
  TShellCollapseAt,
  TShellFrame,
  TSidebarHeaderActionPosition,
  TSidebarHeaderActionCompact,
} from './components/Shell.d'
export { default as NbSidebarBrand } from './components/SidebarBrand.vue'
export { default as NbSidebarCollapseToggle } from './components/SidebarCollapseToggle.vue'
export type { ISidebarCollapseToggleProps } from './components/SidebarCollapseToggle.d'
export { default as NbSidebarHeaderToggle } from './components/SidebarHeaderToggle.vue'
export type { ISidebarHeaderToggleProps } from './components/SidebarHeaderToggle.d'
export type { ISidebarBrandProps } from './components/SidebarBrand.d'
export { default as NbSidebarLink } from './components/SidebarLink.vue'
export type { ISidebarLinkProps } from './components/SidebarLink.d'
export { default as NbSidebarMenu } from './components/SidebarMenu.vue'
export type { ISidebarMenuProps } from './components/SidebarMenu.d'
export { default as NbSidebarMenuGroup } from './components/SidebarMenuGroup.vue'
export type { ISidebarMenuGroupProps } from './components/SidebarMenuGroup.d'
export { default as NbSidebarMenuItem } from './components/SidebarMenuItem.vue'
export { default as NbSidebarStatus } from './components/SidebarStatus.vue'
export type { ISidebarMenuItemProps } from './components/SidebarMenuItem.d'
export type { ISidebarStatusProps } from './components/SidebarStatus.d'
export { default as NbToast } from './components/Toast.vue'
export type { TToastVariant, IToastCta } from './components/Toast.vue'
export { default as NbToaster } from './components/Toaster.vue'
export type { IToasterProps } from './components/Toaster.d'
export type { TToasterPlacement } from './components/Toaster.d'
export { default as NbProgressBar } from './components/ProgressBar.vue'
export type { IProgressBarProps } from './components/ProgressBar.d'
export {
  EProgressBarSize,
  EProgressBarStatus,
} from './components/ProgressBar.d'
// ── Loading ──────────────────────────────────────────────────────────────────
// Indeterminate waiting. NbProgressBar above covers the determinate case; pick
// between them in docs/components/spinner.md.
export { default as NbSpinner } from './components/Spinner.vue'
export type { ISpinnerProps } from './components/Spinner.d'
export { default as NbStat } from './components/Stat.vue'
export type { IStatProps, TStatStatus, TStatTrend } from './components/Stat.d'
export { default as NbSuggestionList } from './components/SuggestionList.vue'
export type { ISuggestionListProps } from './components/SuggestionList.d'
export {
  ESpinnerSize,
  ESpinnerOverlay,
  ESpinnerTone,
} from './components/Spinner.d'
// The one exception to a blocking overlay's containment: a live region an
// application owns and mounts at the top of the document. Without it, a toast
// raised while `overlay="page"` is up is painted above the scrim and silent,
// because `inert` removes a subtree from the accessibility tree too.
export {
  markOverlayExempt,
  NB_OVERLAY_EXEMPT_ATTR,
} from './components/Spinner.overlay'
export { default as NbInlineEdit } from './components/InlineEdit.vue'
export type {
  IInlineEditProps,
  TInlineEditSize,
} from './components/InlineEdit.d'
export { default as NbInlineLoading } from './components/InlineLoading.vue'
export type { IInlineLoadingProps } from './components/InlineLoading.d'
export { EInlineLoadingStatus } from './components/InlineLoading.d'
export { default as NbInputGroup } from './components/InputGroup.vue'
export type {
  IInputGroupProps,
  TInputGroupSize,
} from './components/InputGroup.d'
export {
  NB_INPUT_GROUP_CONTEXT,
  useInputGroupField,
} from './components/InputGroup.context'
export type { IInputGroupContext } from './components/InputGroup.context'
export { default as NbSearch } from './components/Search.vue'
export type { ISearchProps } from './components/Search.d'
export { default as NbSkeleton } from './components/Skeleton.vue'
export type { ISkeletonProps, TSkeletonTypeSet } from './components/Skeleton.d'
export { ESkeletonVariant } from './components/Skeleton.d'
export { default as NbWireframe } from './components/Wireframe.vue'
export type {
  IWireframeProps,
  IWireframeSpec,
  IWireframeColumn,
  TWireframePart,
} from './components/Wireframe.d'
export { default as NbRadio } from './components/Radio.vue'
export type { IRadioOption, IRadioProps } from './components/Radio.d'
export { ERadioDirection } from './components/Radio.d'
export { default as NbRating } from './components/Rating.vue'
export type { IRatingProps, TRatingSize } from './components/Rating.d'
export { default as NbAppUpdate } from './components/AppUpdate.vue'
export type {
  IAppUpdateProps,
  TAppUpdatePlacement,
} from './components/AppUpdate.d'
export { default as NbNotificationCenter } from './components/NotificationCenter.vue'
export type {
  INotificationItem,
  INotificationTriggerProps,
  INotificationMarkAllProps,
  INotificationCenterProps,
  IPanelPlacementOptions,
  IPanelPlacement,
} from './components/NotificationCenter.d'
export { default as NbNotificationCenterItem } from './components/NotificationCenterItem.vue'
export type {
  TNotificationStatus,
  TNotificationVariant,
  INotificationCenterItemProps,
} from './components/NotificationCenterItem.d'
export { default as NbNumberInput } from './components/NumberInput.vue'
export { default as NbSlider } from './components/Slider.vue'
export type { ISliderProps, TActiveHandle } from './components/Slider.d'
// ── Flow progress ────────────────────────────────────────────────────────────
// A linear multi-step indicator. It reports where a wizard is, it does not own
// the flow. NbWalkthrough is the other thing: a guided tour over existing UI.
export { default as NbStepper } from './components/Stepper.vue'
export { default as NbStepperStep } from './components/StepperStep.vue'
export type {
  IStepperProps,
  IStepperStepProps,
  IStepperLabels,
} from './components/Stepper.d'
export {
  EStepperOrientation,
  EStepperSize,
  EStepStatus,
} from './components/Stepper.d'
export { default as NbSparkline } from './components/Charts/Sparkline.vue'
export type { ISparklineProps } from './components/Charts/Sparkline.d'

// The chart colour contract. Charts paint through the eight `--nb-c-chart-*`
// role tokens, but the sequential and diverging ramps cannot be expressed by
// setting a custom property: they are built with `color-mix()`, so a consumer
// needs these builders. Documented in docs/components/charts/color.md.
export {
  CHART_ROLE_COUNT,
  DEFAULT_PALETTE,
  colorAt,
  chartRole,
  seriesColors,
  sequentialAt,
  divergingAt,
  rampSteps,
} from './components/Charts/shared/palette'
export type { TChartMark } from './components/Charts/shared/palette'
export { default as NbSelect } from './components/Select.vue'
export { default as NbTableOfContents } from './components/TableOfContents.vue'
export type {
  ITableOfContentsItem,
  ITableOfContentsProps,
  TTableOfContentsVariant,
} from './components/TableOfContents.d'
export type { ITableOfContentsNode } from './components/TableOfContents.d'
export { default as NbTabs } from './components/Tabs.vue'
export type { ITabItem, ITabsProps } from './components/Tabs.d'
export { ETabsVariant, ETabsSize } from './components/Tabs.d'
export { default as NbTextInput } from './components/TextInput.vue'
export type { ISelectOption, ISelectProps } from './components/Select.d'

export { default as NbTree } from './components/Tree.vue'
export { default as NbTreeNode } from './components/TreeNode.vue'
export type {
  ITreeProps,
  ITreeNodeProps,
  ITreeContext,
  ITreeDropEvent,
  ITreeDragState,
  TTreeDropPosition,
} from './components/Tree.d'
export { default as NbBottomPanel } from './components/BottomPanel.vue'
export type { TBottomPanelSize } from './components/BottomPanel.d'
export type { IBottomPanelProps } from './components/BottomPanel.d'
export { default as NbShellPanel } from './components/ShellPanel.vue'
export type {
  IShellPanelProps,
  TShellPanelSize,
} from './components/ShellPanel.d'
export { default as NbBlueprint } from './components/Blueprint.vue'
export type {
  IBlueprintConnection,
  IBlueprintCard,
  IBlueprintCardMove,
  IBlueprintProps,
  IBlueprintController,
  IBlueprintCanvasPoint,
  IBlueprintScreenPoint,
  IBlueprintCardPaint,
  IBlueprintConnectionEnd,
  TBlueprintRenderer,
  TBlueprintBackground,
} from './components/Blueprint.types'
// The signal-flow auto-layout as a standalone pure function, for hosts that
// want to compute card positions without mounting the canvas (or to reuse the
// banding elsewhere). NbBlueprint.autoLayout() calls this internally.
export { computeAutoLayout } from './components/blueprint-autolayout'
export type {
  IAutoLayoutCard,
  IAutoLayoutEdge,
  IAutoLayoutOptions,
  TAutoLayoutEdgeKind,
} from './components/blueprint-autolayout'
export { default as NbBlueprintControls } from './components/BlueprintControls.vue'
export type {
  IBlueprintControlsProps,
  TBlueprintChromePosition,
} from './components/BlueprintControls.d'
export { default as NbCanvasControls } from './components/CanvasControls.vue'
export { default as NbCanvasControlsGroup } from './components/CanvasControlsGroup.vue'
export type {
  ICanvasControlsProps,
  ICanvasControlsGroupProps,
  TCanvasControlsPosition,
} from './components/CanvasControls.d'
export { default as NbBlueprintMinimap } from './components/BlueprintMinimap.vue'
export type { IBlueprintMinimapProps } from './components/BlueprintMinimap.d'
export {
  NB_BLUEPRINT_CONTEXT,
  NB_BLUEPRINT_CONTROLLER,
} from './components/Blueprint.context'
export { BlueprintLiveData } from './components/blueprint-pixi/live-data'
export { default as NbBlueprintCard } from './components/BlueprintCard.vue'
export type {
  IBlueprintPort,
  IBlueprintCardProps,
  IBlueprintCardParameter,
  TBlueprintCardStatus,
  TBlueprintPinDataType,
  TBlueprintKnownPinDataType,
} from './components/BlueprintCard.types'
export { default as NbBlueprintBackground } from './components/BlueprintBackground.vue'
export type {
  IBlueprintBackgroundProps,
  TBlueprintBackgroundVariant,
} from './components/BlueprintBackground.d'

// Registered by the plugin since before this block existed, but never given a
// named export, so `<NbForm>` worked while `import { NbForm }` did not. Found by
// tests/component-registration.test.ts once it started treating the component
// folder as the source of truth rather than comparing two lists that could both
// be wrong in the same way.
export { default as NbAiLabel } from './components/AiLabel.vue'
export type { IAiLabelProps } from './components/AiLabel.d'
export { EAiLabelVariant, EAiLabelSize } from './components/AiLabel.d'
export { default as NbFileUploader } from './components/FileUploader.vue'
export type { IFileItem, IFileUploaderProps } from './components/FileUploader.d'
export { EFileUploaderStatus } from './components/FileUploader.d'
export { default as NbForm } from './components/Form.vue'
export type { IFormProps } from './components/Form.d'
export { default as NbCodeEditor } from './components/CodeEditor.vue'
export type { ICodeEditorProps } from './components/CodeEditor.d'
export { default as NbCodeInput } from './components/CodeInput.vue'
export type {
  ICodeInputExpose,
  ICodeInputProps,
  TCodeInputMode,
  TCodeInputSize,
  TCodeInputState,
} from './components/CodeInput.d'
export { default as NbImageCropper } from './components/ImageCropper.vue'
export type { ICropRect, IImageCropperProps } from './components/ImageCropper.d'
export { EHandleName } from './components/ImageCropper.d'
export { default as NbImagePicker } from './components/ImagePicker.vue'
export type {
  IImagePickerProps,
  TImagePickerRejection,
} from './components/ImagePicker.d'

// Onboarding: walkthrough / product tour
export { default as NbWalkthrough } from './components/Walkthrough.vue'
export type {
  IWalkthrough,
  IWalkthroughStep,
  IWalkthroughProps,
  IWalkthroughRecord,
  IWalkthroughStorage,
  IWalkthroughOptions,
  IWalkthroughController,
  IWalkthroughLabels,
  TWalkthroughPlacement,
  TWalkthroughOutcome,
  TWalkthroughTarget,
} from './components/Walkthrough.d'
export {
  createLocalStorageWalkthroughStorage,
  createMemoryWalkthroughStorage,
  createDefaultWalkthroughStorage,
  WALKTHROUGH_STORAGE_PREFIX,
} from './utils/walkthroughStorage.helper'
export {
  ancestorsOf,
  subtreeOf,
  isInvalidTarget,
  moveTargets,
  planTreeMove,
  nestByDepth,
} from './utils/treeMove.helper'
export type {
  ITreeMoveNode,
  ITreeMovePlan,
  ITreeMoveTarget,
  TTreeMovePlacement,
} from './utils/treeMove.helper'
export {
  resolveTourTarget,
  tourStepSelector,
  isTargetVisible,
  TOUR_STEP_ATTRIBUTE,
} from './utils/tourTarget.helper'

// Directives
export { default as nbTooltipDirective } from './directives/ToolTip.directive'
export { dismissAllTooltips } from './directives/ToolTip.directive'
// The tooltip's binding types. Without these the documented
// `const opts: ITooltipOptions = { ... }` does not compile for a consumer:
// there is no `export *` in this entry, so a type that is not named here
// does not reach dist/index.d.ts.
export type {
  ITooltipOptions,
  TTooltipAria,
  TTooltipStatus,
  TTooltipTrigger,
  TTooltipReason,
  TTooltipDirective,
} from './directives/ToolTip.directive'
export { default as nbTourStepDirective } from './directives/TourStep.directive'

// Composables
export { useCommandPalette } from './composables/useCommandPalette.composable'
export {
  useToast,
  createToastQueue,
  resetToastQueue,
  NB_TOAST_QUEUE_KEY,
  NB_TOAST_DURATIONS,
  NB_TOAST_STATUS_LABELS,
} from './composables/useToast.composable'
export type {
  IToastQueue,
  IToastQueueOptions,
  IToastOptions,
  IToastHandle,
  IToastRecord,
  IToastLabels,
  TToastPatch,
  TToastDismissReason,
} from './composables/useToast.composable'
export {
  useConfirm,
  dismissConfirms,
  NB_CONFIRM_DEFAULT_ERROR,
} from './composables/useConfirm.composable'
export type { TConfirmFn } from './composables/useConfirm.composable'
export { useWalkthrough } from './composables/useWalkthrough.composable'
export {
  useAppUpdate,
  isChunkLoadError,
  resetAppUpdate,
} from './composables/useAppUpdate.composable'
export type {
  TAppUpdateState,
  IAppUpdateOptions,
  IAppUpdateRouter,
  IAppUpdateRoute,
} from './composables/useAppUpdate.composable'
export {
  useReducedMotion,
  prefersReducedMotion,
} from './composables/useReducedMotion.composable'
export { motion, easing } from './tokens/motion'
export type { TMotionStep, TEasingRole } from './tokens/motion'
export {
  usePhoneLayout,
  NB_PHONE_QUERY,
  NB_PHONE_TOUCH_QUERY,
} from './composables/usePhoneLayout.composable'
export { useContextMenu } from './composables/useContextMenu.composable'
// The catalogue of strings the library renders without a prop (accessible
// names, icon-button titles, chart fallbacks, toast status words), with en-US
// defaults. Props that already carry a label still win over it.
export {
  provideNbStrings,
  useNbStrings,
  resetNbStrings,
  NB_DEFAULT_STRINGS,
  NB_STRINGS_KEY,
} from './composables/useNbStrings.composable'
export type {
  INbStrings,
  TNbStringsOverrides,
} from './composables/useNbStrings.composable'
// Plural forms through Intl.PluralRules, never a ternary on `count === 1`.
export { pluralize } from './utils/pluralize.helper'
export type { IPluralForms } from './utils/pluralize.helper'
// Middle truncation for long record names, which keeps both ends readable.
export { truncateMiddle } from './utils/truncateMiddle.helper'
// CSV in and out, as RFC 4180 has it, for NbSpreadsheet and anything else.
export { parseCsv, toCsv } from './utils/csv.helper'
export { useInlineLoading } from './composables/useInlineLoading.composable'
export type {
  TInlineLoadingStatus,
  IUseInlineLoading,
  IUseInlineLoadingOptions,
} from './composables/useInlineLoading.composable'
// The shared "loading complete" live region behind NbSpinner's and
// NbSkeleton's `completeLabel`. Exported so an app that unmounts an indicator
// through its own routing can still announce the arrival.
// `suppressLoadingAnnouncement` is its other half: a failed load must not be
// reported as an arrival, and only the catch block knows which one it was.
export {
  announceLoadingComplete,
  suppressLoadingAnnouncement,
} from './composables/useLoadingAnnouncer.composable'
// The counted page-scroll lock every blocking surface in the library shares.
// Exported so an application's own overlay joins the same count instead of
// becoming a fourth owner of `body { overflow }`.
export {
  acquireScrollLock,
  releaseScrollLock,
  useScrollLock,
} from './composables/useScrollLock.composable'
// The supported way for a view to put controls into the surrounding NbShell.
// Replaces hand-rolled DOM ids used as teleport targets.
export { useShellSlot } from './composables/useShellSlot.composable'
export type {
  TShellSlotName,
  TShellSlotClaim,
  IShellSlotOptions,
  IShellSlot,
} from './composables/useShellSlot.composable'
// Whether the surrounding NbShell has collapsed, and whether its inspector is a
// sheet, so content can make room for the frame's own controls.
export { useShellLayout } from './composables/useShellLayout.composable'
export type { IShellLayout } from './composables/useShellLayout.composable'
export { useTheme, configureTheme } from './composables/useTheme.composable'
export type {
  TTheme,
  TResolvedTheme,
  IThemeOptions,
  IThemeController,
} from './composables/useTheme.composable'
export {
  useAppearance,
  configureAppearance,
  appearanceAttribute,
} from './composables/useAppearance.composable'
export type {
  TAppearance,
  IAppearanceOptions,
  IAppearanceController,
} from './composables/useAppearance.composable'
export {
  useDarkSurfaces,
  configureDarkSurfaces,
  darkSurfacesAttribute,
} from './composables/useDarkSurfaces.composable'
export type {
  TDarkSurfaces,
  IDarkSurfacesOptions,
  IDarkSurfacesController,
} from './composables/useDarkSurfaces.composable'
export {
  useNamedTheme,
  configureNamedTheme,
  isValidThemeId,
} from './composables/useNamedTheme.composable'
export { useSidebarVariant } from './composables/useSidebarVariant.composable'
export type {
  ISidebarVariantOptions,
  ISidebarVariantController,
} from './composables/useSidebarVariant.composable'
export type {
  TNamedTheme,
  INamedThemeOptions,
  INamedThemeController,
} from './composables/useNamedTheme.composable'
export { useBlueprint } from './composables/useBlueprint.composable'
export {
  useSurfaceLayer,
  useLayer,
  clampLayer,
  layerClassFor,
  probeLayerFromDom,
  NB_LAYER_INJECTION_KEY,
  NB_LAYER_ATTRIBUTE,
  NB_MIN_LAYER,
  NB_MAX_LAYER,
} from './composables/useSurfaceLayer.composable'
export type {
  TLayerLevel,
  ILayerProbeResult,
  IUseSurfaceLayerOptions,
  IUseSurfaceLayerResult,
} from './composables/useSurfaceLayer.composable'

// Plugins
export { NbCommandPalettePlugin } from './plugins/commandPalette'

// Labs plugin (experimental components)
export { default as NubiscoUILabs } from './labs'
export { default as NbSpreadsheet } from './components/Spreadsheet.vue'
export type {
  ISpreadsheetProps,
  ISpreadsheetColumn,
  ISpreadsheetRow,
  ISpreadsheetCellAttrs,
  ISpreadsheetChange,
  ISpreadsheetSelection,
  TSpreadsheetCellType,
  TSpreadsheetAlign,
  TSpreadsheetPinCol,
  TSpreadsheetPinRow,
  TSpreadsheetSortDir,
  TSpreadsheetSize,
  TSpreadsheetColumnHeaders,
  TSpreadsheetValue,
  TSpreadsheetCells,
  TSpreadsheetExtent,
  ISpreadsheetExtent,
  TSpreadsheetIntent,
  TSpreadsheetNumberFormat,
  ISpreadsheetCellStyle,
  TSpreadsheetStyles,
  TSpreadsheetRule,
  ISpreadsheetConditionalFormat,
  ISpreadsheetCsvOptions,
} from './components/Spreadsheet.d'
