import type { App } from 'vue'
import NbAccordion from './Accordion.vue'
import NbAccordionItem from './AccordionItem.vue'
import NbActionGroup from './ActionGroup.vue'
import NbAiLabel from './AiLabel.vue'
import NbAiProvider from './AiProvider.vue'
import NbAiUsage from './AiUsage.vue'
import NbAppIcon from './AppIcon.vue'
import NbAvatar from './Avatar.vue'
import NbBadge from './Badge.vue'
import NbBanner from './Banner.vue'
import NbBarChart from './Charts/BarChart.vue'
import NbBatchActions from './BatchActions.vue'
import NbBoard from './Board.vue'
import NbBreadcrumbs from './Breadcrumbs.vue'
import NbButton from './Button.vue'
import NbButtonSet from './ButtonSet.vue'
import NbCalendar from './Calendar.vue'
import NbCard from './Card.vue'
import NbCardGrid from './CardGrid.vue'
import NbChatMessage from './ChatMessage.vue'
import NbChatThread from './ChatThread.vue'
import NbCopyButton from './CopyButton.vue'
import NbBackToTop from './BackToTop.vue'
import NbBriefing from './Briefing.vue'
import NbBriefingDestination from './BriefingDestination.vue'
import NbDatePicker from './DatePicker.vue'
import NbCheckbox from './Checkbox.vue'
import NbCheckboxGroup from './CheckboxGroup.vue'
import NbChipGroup from './ChipGroup.vue'
import NbCloseButton from './CloseButton.vue'
import NbCodeInput from './CodeInput.vue'
import NbColorPanel from './ColorPanel.vue'
import NbColorPicker from './ColorPicker.vue'
import NbColorStrip from './ColorStrip.vue'
import NbDataTable from './DataTable.vue'
import NbDefinitionList from './DefinitionList.vue'
import NbDefinitionListItem from './DefinitionListItem.vue'
import NbPageLayout from './PageLayout.vue'
import NbPageHeader from './PageHeader.vue'
import NbStructuredList from './StructuredList.vue'
import NbContainedList from './ContainedList.vue'
import NbContainedListItem from './ContainedListItem.vue'
import NbDragHandle from './DragHandle.vue'
import NbEmptyState from './EmptyState.vue'
import NbPagination from './Pagination.vue'
import NbFileUploader from './FileUploader.vue'
import NbGanttChart from './Charts/GanttChart.vue'
import NbFlag from './Flag.vue'
import NbFloatingToolbar from './FloatingToolbar.vue'
import NbToolbar from './Toolbar.vue'
import NbContentSwitcher from './ContentSwitcher.vue'
import NbForm from './Form.vue'
import NbGrid from './Grid.vue'
import NbIcon from './Icon.vue'
import NbInfoHint from './InfoHint.vue'
import NbInterpolationChart from './Charts/InterpolationChart.vue'
import NbCodeEditor from './CodeEditor.vue'
import NbImageCropper from './ImageCropper.vue'
import NbImagePicker from './ImagePicker.vue'
import NbJsonTree from './JsonTree.vue'
import NbLogView from './LogView.vue'
import NbLineChart from './Charts/LineChart.vue'
import NbLabel from './Label.vue'
import NbField from './Field.vue'
import NbMenu from './Menu.vue'
import NbMenuBar from './MenuBar.vue'
import NbMenuBarItem from './MenuBarItem.vue'
import NbMenuItem from './MenuItem.vue'
import NbMenuDivider from './MenuDivider.vue'
import NbSubmenu from './Submenu.vue'
import NbCommandPalette from './CommandPalette.vue'
import NbNubiscoMark from './NubiscoMark.vue'
import NbNubiscoPlatformMark from './NubiscoPlatformMark.vue'
import NbMessage from './Message.vue'
import NbModal from './Modal.vue'
import NbConfirm from './Confirm.vue'
import NbConsent from './Consent.vue'
import NbEntryCard from './EntryCard.vue'
import NbNotificationCenter from './NotificationCenter.vue'
import NbNotificationCenterItem from './NotificationCenterItem.vue'
import NbNumberInput from './NumberInput.vue'
import NbOverflowMenu from './OverflowMenu.vue'
import NbLayer from './Layer.vue'
import NbPanel from './Panel.vue'
import NbPieChart from './Charts/PieChart.vue'
import NbPopover from './Popover.vue'
import NbProgressBar from './ProgressBar.vue'
import NbRadio from './Radio.vue'
import NbRating from './Rating.vue'
import NbAppUpdate from './AppUpdate.vue'
import NbReorderList from './ReorderList.vue'
import NbSelect from './Select.vue'
import NbShell from './Shell.vue'
import NbSidebarBrand from './SidebarBrand.vue'
import NbSidebarCollapseToggle from './SidebarCollapseToggle.vue'
import NbSidebarHeaderToggle from './SidebarHeaderToggle.vue'
import NbSidebarLink from './SidebarLink.vue'
import NbSidebarMenu from './SidebarMenu.vue'
import NbSidebarMenuGroup from './SidebarMenuGroup.vue'
import NbSidebarMenuItem from './SidebarMenuItem.vue'
import NbSidebarStatus from './SidebarStatus.vue'
import NbSlider from './Slider.vue'
import NbSpreadsheet from './Spreadsheet.vue'
import NbStepper from './Stepper.vue'
import NbStepperStep from './StepperStep.vue'
import NbSpinner from './Spinner.vue'
import NbStat from './Stat.vue'
import NbSuggestionList from './SuggestionList.vue'
import NbInlineEdit from './InlineEdit.vue'
import NbInlineLoading from './InlineLoading.vue'
import NbInputGroup from './InputGroup.vue'
import NbSearch from './Search.vue'
import NbSkeleton from './Skeleton.vue'
import NbSparkline from './Charts/Sparkline.vue'
import NbSwitch from './Switch.vue'
import NbTableOfContents from './TableOfContents.vue'
import NbTabs from './Tabs.vue'
import NbTextInput from './TextInput.vue'
import NbToast from './Toast.vue'
import NbToaster from './Toaster.vue'
import NbTree from './Tree.vue'
import NbTreeNode from './TreeNode.vue'
import NbUserMenu from './UserMenu.vue'
import NbVideo from './Video.vue'
import NbBottomPanel from './BottomPanel.vue'
import NbShellPanel from './ShellPanel.vue'
import NbBlueprint from './Blueprint.vue'
import NbBlueprintBackground from './BlueprintBackground.vue'
import NbBlueprintCard from './BlueprintCard.vue'
import NbBlueprintControls from './BlueprintControls.vue'
import NbCanvasControls from './CanvasControls.vue'
import NbCanvasControlsGroup from './CanvasControlsGroup.vue'
import NbBlueprintMinimap from './BlueprintMinimap.vue'
import NbWalkthrough from './Walkthrough.vue'
import NbWireframe from './Wireframe.vue'

const components = {
  NbAccordion,
  NbAccordionItem,
  NbActionGroup,
  NbAiLabel,
  NbAiProvider,
  NbAiUsage,
  NbAppIcon,
  NbAvatar,
  NbBadge,
  NbBanner,
  NbBarChart,
  NbBatchActions,
  NbBoard,
  NbBreadcrumbs,
  NbButton,
  NbButtonSet,
  NbCalendar,
  NbCard,
  NbCardGrid,
  NbChatMessage,
  NbChatThread,
  NbCopyButton,
  NbBackToTop,
  NbBriefing,
  NbBriefingDestination,
  NbDatePicker,
  NbCheckbox,
  NbCheckboxGroup,
  NbChipGroup,
  NbCloseButton,
  NbDefinitionList,
  NbDefinitionListItem,
  NbPageLayout,
  NbPageHeader,
  NbStructuredList,
  NbContainedList,
  NbContainedListItem,
  NbDragHandle,
  NbEmptyState,
  NbReorderList,
  NbColorPanel,
  NbColorPicker,
  NbColorStrip,
  NbDataTable,
  NbPagination,
  NbFileUploader,
  NbGanttChart,
  NbFlag,
  NbFloatingToolbar,
  NbToolbar,
  NbContentSwitcher,
  NbForm,
  NbGrid,
  NbIcon,
  NbInfoHint,
  NbInterpolationChart,
  NbCodeEditor,
  NbCodeInput,
  NbImageCropper,
  NbImagePicker,
  NbJsonTree,
  NbLogView,
  NbLabel,
  NbField,
  NbLineChart,
  NbMenu,
  NbMenuBar,
  NbMenuBarItem,
  NbMenuItem,
  NbMenuDivider,
  NbSubmenu,
  NbCommandPalette,
  NbMessage,
  NbModal,
  NbConfirm,
  NbConsent,
  NbEntryCard,
  NbNotificationCenter,
  NbNotificationCenterItem,
  NbNumberInput,
  NbOverflowMenu,
  NbLayer,
  NbPanel,
  NbPieChart,
  NbPopover,
  NbProgressBar,
  NbRadio,
  NbRating,
  NbAppUpdate,
  NbSelect,
  NbShell,
  NbSidebarBrand,
  NbSidebarCollapseToggle,
  NbSidebarHeaderToggle,
  NbSidebarLink,
  NbSidebarMenu,
  NbSidebarMenuGroup,
  NbSidebarMenuItem,
  NbSidebarStatus,
  NbSlider,
  NbSpreadsheet,
  NbStepper,
  NbStepperStep,
  NbSpinner,
  NbStat,
  NbSuggestionList,
  NbInlineEdit,
  NbInlineLoading,
  NbInputGroup,
  NbSearch,
  NbSkeleton,
  NbSparkline,
  NbSwitch,
  NbTableOfContents,
  NbTabs,
  NbTextInput,
  NbToast,
  NbToaster,
  NbTree,
  NbTreeNode,
  NbNubiscoMark,
  NbNubiscoPlatformMark,
  NbUserMenu,
  NbVideo,
  NbBottomPanel,
  NbShellPanel,
  NbBlueprint,
  NbBlueprintBackground,
  NbBlueprintCard,
  NbBlueprintControls,
  NbCanvasControls,
  NbCanvasControlsGroup,
  NbBlueprintMinimap,
  NbWalkthrough,
  NbWireframe,
}

export default {
  install(app: App) {
    Object.entries(components).forEach(([name, component]) => {
      app.component(name, component)
    })
  },
}
