// Registry of UI components for documentation
import * as React from 'react';

export interface IRegistryEntry {
  name: string;
  description: string;
  type: 'registry:ui' | 'registry:example' | 'registry:style';
  component: React.ComponentType<any> | React.LazyExoticComponent<React.ComponentType<any>> | null;
  code?: string;
  registryDependencies?: string[];
  files?: Array<{
    path: string;
    type: string;
    target: string;
  }>;
  categories?: string[];
  meta?: Record<string, any>;
}

import { AccessibilityWidgetDefault } from '@/components/examples/accessibility-widget-demo';
import { AccordionDefault, AccordionMultiple } from '@/components/examples/accordion-demo';
import { AccordionBorderless } from '@/components/examples/accordion-demo';
import {
  AlertControlled,
  AlertDefault,
  AlertDismissible,
  AlertStatuses,
  AlertSystem,
  AlertSystemLayouts,
  AlertToast,
  AlertWithActions,
  AlertWithFooter,
  AlertWithProgress,
} from '@/components/examples/alert-demo';
import {
  AvatarColors,
  AvatarDefault,
  AvatarGroupDemo,
  AvatarNumberDemo,
  AvatarProfile,
  AvatarSizes,
  AvatarStatus,
} from '@/components/examples/avatar-demo';
import {
  BadgeAttached,
  BadgeDefault,
  BadgeDigit,
  BadgeDot,
  BadgeIcon,
  BadgeSizes,
} from '@/components/examples/badge-demo';
import {
  BiometricCaptureDefault,
  BiometricCaptureDeviceCheck,
  BiometricCaptureResults,
  BiometricCaptureStages,
} from '@/components/examples/biometric-capture-demo';
import {
  BreadcrumbCustomSeparator,
  BreadcrumbDefault,
  BreadcrumbWithEllipsis,
} from '@/components/examples/breadcrumb-demo';
import {
  ButtonColors,
  ButtonDefault,
  ButtonIconButtons,
  ButtonLoading,
  ButtonPill,
  ButtonSizes,
  ButtonVariants,
  ButtonWithIcons,
} from '@/components/examples/button-demo';
import {
  ButtonGroupDefault,
  ButtonGroupThemes,
  ButtonGroupToolbar,
  ButtonGroupVertical,
} from '@/components/examples/button-group-demo';
import {
  CalendarBounded,
  CalendarDefault,
  CalendarMonthView,
  CalendarRange,
  CalendarYearView,
} from '@/components/examples/calendar-demo';
import { CardElevated } from '@/components/examples/card-demo';
import { CardDefault, CardGrid, CardSimple, CardWithImage } from '@/components/examples/card-demo';
import {
  CarouselAutoPlay,
  CarouselDark,
  CarouselDefault,
} from '@/components/examples/carousel-demo';
import {
  ChartBar,
  ChartBubble,
  ChartDoughnut,
  ChartHorizontalBar,
  ChartLine,
  ChartMultiAxisLine,
  ChartPie,
  ChartPolarArea,
  ChartRadar,
  ChartScatter,
  ChartStackedBar,
} from '@/components/examples/chart-demo';
import {
  CheckboxDefault,
  CheckboxDescriptions,
  CheckboxGroupExample,
  CheckboxParentChild,
  CheckboxSizes,
  CheckboxStates,
  CheckboxVariants,
} from '@/components/examples/checkbox-demo';
import {
  ChipChoice,
  ChipDefault,
  ChipDisabled,
  ChipFilter,
  ChipGroupCounts,
  ChipGroupScroll,
  ChipRemovable,
  ChipSizes,
  ChipTypes,
  ChipWithIcon,
} from '@/components/examples/chip-demo';
import {
  CloseButtonDefault,
  CloseButtonDisabled,
  CloseButtonSizes,
  CloseButtonVariants,
} from '@/components/examples/close-button-demo';
import { CollapseDefault } from '@/components/examples/collapse-demo';
import {
  ComboboxDefault,
  ComboboxFilters,
  ComboboxMultiple,
  ComboboxSizes,
  ComboboxStatuses,
} from '@/components/examples/combobox-demo';
import {
  ConsentItemDefault,
  ConsentItemError,
  ConsentItemPurpose,
  ConsentItemStatus,
} from '@/components/examples/consent-item-demo';
import {
  DatePickerDefault,
  DatePickerTriggers,
  DateRangePickerDefault,
  DateTimePicker12Hour,
  DateTimePickerDefault,
  TimePickerFieldDefault,
} from '@/components/examples/date-picker-demo';
import { DividerDefault, DividerInList, DividerVertical } from '@/components/examples/divider-demo';
import {
  DraftStatusBanner,
  DraftStatusDefault,
  DraftStatusExpired,
  DraftStatusLive,
  DraftStatusTypes,
} from '@/components/examples/draft-status-demo';
import {
  DrawerDefault,
  DrawerNonModal,
  DrawerSides,
  DrawerStructured,
} from '@/components/examples/drawer-demo';
import {
  DropdownButtonIcon,
  DropdownCheckItems,
  DropdownDefault,
  DropdownDisabledItems,
  DropdownOverflow,
  DropdownSelectControlled,
  DropdownSelectMultiple,
  DropdownSelectSingle,
  DropdownSelectSizes,
  DropdownSelectStates,
  DropdownWithShortcuts,
} from '@/components/examples/dropdown-demo';
import {
  EmptyStateCustomMedia,
  EmptyStateDefault,
  EmptyStateWithAction,
  EmptyStateWithDescription,
} from '@/components/examples/empty-state-demo';
import {
  EscalationPathDefault,
  EscalationPathEscalated,
} from '@/components/examples/escalation-path-demo';
import {
  FeedbackRatingDefault,
  FeedbackWidgetDefault,
} from '@/components/examples/feedback-widget-demo';
import {
  FileUploadDefault,
  FileUploadDisabled,
  FileUploadError,
  FileUploadScan,
  FileUploadStates,
} from '@/components/examples/file-upload-demo';
import {
  FloatingActionMenuDefault,
  FloatingActionMenuLabelled,
  FloatingActionMenuSpaced,
} from '@/components/examples/floating-action-menu-demo';
import { FooterDefault } from '@/components/examples/footer-demo';
import {
  FormFieldControls,
  FormFieldDefault,
  FormFieldGroupDemo,
  FormFieldStatuses,
} from '@/components/examples/form-field-demo';
import {
  ImageDefault,
  ImageOverlayBottom,
  ImageOverlayFull,
  ImageOverlayTop,
  ImageRatios,
  ImageRounded,
} from '@/components/examples/image-demo';
import {
  IndiaMapDefault,
  IndiaMapSelectable,
  IndiaMapThresholds,
} from '@/components/examples/india-map-demo';
import {
  InputAadhaarDefault,
  InputAadhaarMasked,
  InputAadhaarValidation,
} from '@/components/examples/input-aadhaar-demo';
import {
  InputDefault,
  InputSizes,
  InputStates,
  InputWithIcons,
} from '@/components/examples/input-demo';
import {
  InputOTPDefault,
  InputOTPLength,
  InputOTPStates,
  InputOTPVerify,
} from '@/components/examples/input-otp-demo';
import {
  InputPanCardDefault,
  InputPanCardValidation,
} from '@/components/examples/input-pan-card-demo';
import {
  JourneyTimelineDefault,
  JourneyTimelineHorizontal,
} from '@/components/examples/journey-timeline-demo';
import {
  LinkAsChild,
  LinkColors,
  LinkDefault,
  LinkDisabled,
  LinkExternal,
  LinkInText,
  LinkSizes,
  LinkWithIcons,
} from '@/components/examples/link-demo';
import {
  ListDefault,
  ListMultiSelect,
  ListSingleSelect,
  ListSingleSelectRadio,
  ListSingleSelectSupportingText,
  ListSizes,
  ListStatus,
  ListSwitch,
  ListWithBadges,
} from '@/components/examples/list-demo';
import {
  MegaMenuColumns,
  MegaMenuDefault,
  MegaMenuDropdown,
  MegaMenuFramedCategories,
  MegaMenuFramedPromo,
  MegaMenuGrid,
  MegaMenuWithPromo,
} from '@/components/examples/mega-menu-demo';
import {
  MobileAppHeaderDefault,
  MobileAppHeaderInternal,
  MobileAppHeaderSurfaces,
} from '@/components/examples/mobile-app-header-demo';
import {
  ModalBackdrops,
  ModalCentered,
  ModalDanger,
  ModalDefault,
  ModalHeaderImage,
  ModalScrollable,
  ModalSizes,
  ModalWithIcon,
} from '@/components/examples/modal-demo';
import { NavbarDefault } from '@/components/examples/navbar-demo';
import {
  NotificationItemDefault,
  NotificationItemDismissible,
  NotificationItemTones,
} from '@/components/examples/notification-item-demo';
import {
  PaginationDefault,
  PaginationJoined,
  PaginationSizes,
  PaginationWithEllipsis,
} from '@/components/examples/pagination-demo';
import {
  PaymentSummaryDefault,
  PaymentSummaryFailed,
  PaymentSummaryReceipt,
  PaymentSummaryWaived,
} from '@/components/examples/payment-summary-demo';
import { PopoverDefault, PopoverPlacements } from '@/components/examples/popover-demo';
import {
  ProgressCircleDefault,
  ProgressCircleHalf,
  ProgressCircleSizes,
  ProgressCircleWithLabel,
} from '@/components/examples/progress-circle-demo';
import {
  ProgressDefault,
  ProgressMultiple,
  ProgressSizes,
  ProgressStriped,
  ProgressThemes,
  ProgressWithLabel,
} from '@/components/examples/progress-demo';
import {
  RadioGroupControlled,
  RadioGroupDefault,
  RadioGroupDescriptions,
  RadioGroupDisabled,
  RadioGroupHorizontal,
  RadioGroupSizes,
  RadioGroupStates,
  RadioGroupVariants,
} from '@/components/examples/radio-group-demo';
import {
  ResultListApplication,
  ResultListDocuments,
  ResultListGrievance,
  ResultListPayment,
  ResultListService,
} from '@/components/examples/result-list-demo';
import {
  SearchDefault,
  SearchFilterModes,
  SearchLoading,
  SearchResults,
  SearchSizes,
  SearchWithTrailingActions,
} from '@/components/examples/search-demo';
import {
  SelectDefault,
  SelectGroups,
  SelectSizes,
  SelectStates,
} from '@/components/examples/select-demo';
import {
  SessionTimerDefault,
  SessionTimerExpire,
  SessionTimerInline,
  SessionTimerWarning,
} from '@/components/examples/session-timer-demo';
import {
  SidebarCollapsed,
  SidebarDefault,
  SidebarProfile,
} from '@/components/examples/sidebar-demo';
import { SkeletonCard, SkeletonDefault, SkeletonList } from '@/components/examples/skeleton-demo';
import {
  SlaProgressAction,
  SlaProgressBadges,
  SlaProgressCircle,
  SlaProgressDefault,
  SlaProgressLinear,
  SlaProgressPill,
} from '@/components/examples/sla-progress-demo';
import {
  SliderDefault,
  SliderDisabled,
  SliderFormatted,
  SliderRange,
  SliderRangeField,
  SliderRangeValue,
  SliderSizes,
  SliderWithInput,
  SliderWithLabel,
  SliderWithSteps,
} from '@/components/examples/slider-demo';
import {
  SocialLinkBrand,
  SocialLinkDefault,
  SocialLinkInverse,
  SocialLinkSizes,
  SocialLinkVariants,
} from '@/components/examples/social-link-demo';
import {
  SpinnerColors,
  SpinnerDefault,
  SpinnerSizes,
  SpinnerVariants,
} from '@/components/examples/spinner-demo';
import {
  StatCardDefault,
  StatCardIcon,
  StatCardLink,
  StatCardTrend,
} from '@/components/examples/stat-card-demo';
import {
  StatusPipelineDefault,
  StatusPipelineLabelPositions,
  StatusPipelineSmall,
  StatusPipelineVertical,
} from '@/components/examples/status-pipeline-demo';
import {
  StepperDefault,
  StepperVertical,
  StepperWarning,
} from '@/components/examples/stepper-demo';
import { TableDefault, TableRichCells, TableSelectable } from '@/components/examples/table-demo';
import {
  TabsDefault,
  TabsDisabled,
  TabsMoreMenu,
  TabsPill,
  TabsSizes,
  TabsVertical,
  TabsVerticalPill,
} from '@/components/examples/tabs-demo';
import {
  TagDefault,
  TagFilled,
  TagOutline,
  TagText,
  TagTonal,
  TagShapes,
  TagSizes,
  TagWithIcon,
} from '@/components/examples/tag-demo';
import {
  TextareaDefault,
  TextareaSizes,
  TextareaStates,
  TextareaWithCount,
} from '@/components/examples/textarea-demo';
import {
  TimePicker12Hour,
  TimePickerDefault,
  TimePickerNoSeconds,
} from '@/components/examples/time-picker-demo';
import { TimeSlotCompactDemo, TimeSlotWeeklyDemo } from '@/components/examples/time-slot-demo';
import {
  ToggleDefault,
  ToggleDisabled,
  ToggleListPattern,
  ToggleSizes,
  ToggleStatus,
  ToggleVariants,
} from '@/components/examples/toggle-demo';
import {
  TooltipDefault,
  TooltipPlacements,
  TooltipSizes,
  TooltipWithIcon,
} from '@/components/examples/tooltip-demo';
import {
  TypographyBlockquote,
  TypographyH1,
  TypographyH2,
  TypographyH3,
  TypographyInlineCode,
  TypographyLarge,
  TypographyLead,
  TypographyList,
  TypographyMuted,
  TypographyP,
  TypographySmall,
  TypographyTable,
} from '@/components/examples/typography-demo';
import {
  VoiceRecorderDefault,
  VoiceRecorderStates,
} from '@/components/examples/voice-recorder-demo';
import { AccessibilityWidget } from '@/components/ui/accessibility-widget';
import { Accordion } from '@/components/ui/accordion';
import { Alert, AlertDescription, AlertLink, AlertTitle } from '@/components/ui/alert';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import { Calendar } from '@/components/ui/calendar';
import { Card } from '@/components/ui/card';
import { Carousel } from '@/components/ui/carousel';
import { Chart } from '@/components/ui/chart';
import { Checkbox } from '@/components/ui/checkbox';
import { Chip } from '@/components/ui/chip';
import { CloseButton } from '@/components/ui/close-button';
import { Collapse } from '@/components/ui/collapse';
import { DatePicker } from '@/components/ui/date-picker';
import { Divider } from '@/components/ui/divider';
import { Drawer } from '@/components/ui/drawer';
import { Dropdown } from '@/components/ui/dropdown';
import { EmptyState } from '@/components/ui/empty-state';
import { FeedbackWidget } from '@/components/ui/feedback-widget';
import { Footer } from '@/components/ui/footer';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { List } from '@/components/ui/list';
import { Modal } from '@/components/ui/modal';
import { Navbar } from '@/components/ui/navbar';
import { Pagination } from '@/components/ui/pagination';
import { Popover } from '@/components/ui/popover';
import { Progress, ProgressBar } from '@/components/ui/progress';
import { ProgressCircle } from '@/components/ui/progress-circle';
import { RadioGroup } from '@/components/ui/radio-group';
import { Search } from '@/components/ui/search';
import { Skeleton } from '@/components/ui/skeleton';
import { Slider } from '@/components/ui/slider';
import { Spinner } from '@/components/ui/spinner';
import { Stepper } from '@/components/ui/stepper';
import { Table } from '@/components/ui/table';
import { Tabs } from '@/components/ui/tabs';
import { Tag } from '@/components/ui/tag';
import { Textarea } from '@/components/ui/textarea';
import { TimePicker } from '@/components/ui/time-picker';
import { Toggle } from '@/components/ui/toggle';
import { Tooltip } from '@/components/ui/tooltip';
import {
  Body1,
  Body2,
  Body3,
  Display1,
  Display2,
  Display3,
  Display4,
  Display5,
  Display6,
  Headline1,
  Headline2,
  Headline3,
  Headline4,
  Headline5,
  Headline6,
  Label1,
  Label2,
  Label3,
  Title1,
  Title2,
  Title3,
} from '@/components/ui/typography';

export const Index: Record<string, IRegistryEntry> = {
  // ── UI components ──────────────────────────────────────────────
  tag: {
    name: 'tag',
    description: 'Small label for categorising or marking content',
    type: 'registry:ui',
    component: Tag,
    files: [{ path: 'components/ui/tag.tsx', type: 'registry:ui', target: '' }],
  },
  badge: {
    name: 'badge',
    description: 'Dot, digit or icon badge that marks another element',
    type: 'registry:ui',
    component: Badge,
    files: [{ path: 'components/ui/badge.tsx', type: 'registry:ui', target: '' }],
  },
  alert: {
    name: 'alert',
    description: 'Contextual feedback message component',
    type: 'registry:ui',
    component: Alert,
    files: [{ path: 'components/ui/alert.tsx', type: 'registry:ui', target: '' }],
  },
  'alert-title': {
    name: 'alert-title',
    description: 'Alert title subcomponent',
    type: 'registry:ui',
    component: AlertTitle,
    files: [{ path: 'components/ui/alert.tsx', type: 'registry:ui', target: '' }],
  },
  'alert-description': {
    name: 'alert-description',
    description: 'Alert description subcomponent',
    type: 'registry:ui',
    component: AlertDescription,
    files: [{ path: 'components/ui/alert.tsx', type: 'registry:ui', target: '' }],
  },
  'alert-link': {
    name: 'alert-link',
    description: 'Alert link subcomponent',
    type: 'registry:ui',
    component: AlertLink,
    files: [{ path: 'components/ui/alert.tsx', type: 'registry:ui', target: '' }],
  },
  breadcrumb: {
    name: 'breadcrumb',
    description: 'Navigation breadcrumb component',
    type: 'registry:ui',
    component: Breadcrumb,
    files: [{ path: 'components/ui/breadcrumb.tsx', type: 'registry:ui', target: '' }],
  },
  spinner: {
    name: 'spinner',
    description: 'Loading spinner indicator',
    type: 'registry:ui',
    component: Spinner,
    files: [{ path: 'components/ui/spinner.tsx', type: 'registry:ui', target: '' }],
  },
  progress: {
    name: 'progress',
    description: 'Progress bar component',
    type: 'registry:ui',
    component: Progress,
    files: [{ path: 'components/ui/progress.tsx', type: 'registry:ui', target: '' }],
  },
  'progress-bar': {
    name: 'progress-bar',
    description: 'Individual progress bar segment',
    type: 'registry:ui',
    component: ProgressBar,
    files: [{ path: 'components/ui/progress.tsx', type: 'registry:ui', target: '' }],
  },
  chip: {
    name: 'chip',
    description: 'Compact filter, choice and input chips, and chip groups',
    type: 'registry:ui',
    component: Chip,
    files: [{ path: 'components/ui/chip.tsx', type: 'registry:ui', target: '' }],
  },
  accordion: {
    name: 'accordion',
    description: 'Collapsible content sections',
    type: 'registry:ui',
    component: Accordion,
    files: [{ path: 'components/ui/accordion.tsx', type: 'registry:ui', target: '' }],
  },
  card: {
    name: 'card',
    description: 'Flexible content container',
    type: 'registry:ui',
    component: Card,
    files: [{ path: 'components/ui/card.tsx', type: 'registry:ui', target: '' }],
  },
  pagination: {
    name: 'pagination',
    description: 'Page navigation component',
    type: 'registry:ui',
    component: Pagination,
    files: [{ path: 'components/ui/pagination.tsx', type: 'registry:ui', target: '' }],
  },
  'button-group': {
    name: 'button-group',
    description: 'Group buttons together',
    type: 'registry:ui',
    component: ButtonGroup,
    files: [{ path: 'components/ui/button-group.tsx', type: 'registry:ui', target: '' }],
  },
  list: {
    name: 'list',
    description: 'List of rows with select, multi-select and switch patterns',
    type: 'registry:ui',
    component: List,
    files: [{ path: 'components/ui/list.tsx', type: 'registry:ui', target: '' }],
  },
  modal: {
    name: 'modal',
    description: 'Dialog overlay component',
    type: 'registry:ui',
    component: Modal,
    files: [{ path: 'components/ui/modal.tsx', type: 'registry:ui', target: '' }],
  },
  dropdown: {
    name: 'dropdown',
    description: 'Select control and action menu with button, overflow and select triggers',
    type: 'registry:ui',
    component: Dropdown,
    files: [{ path: 'components/ui/dropdown.tsx', type: 'registry:ui', target: '' }],
  },
  tabs: {
    name: 'tabs',
    description: 'Tabs with underline and pill styles, sizes, vertical orientation and a more menu',
    type: 'registry:ui',
    component: Tabs,
    files: [{ path: 'components/ui/tabs.tsx', type: 'registry:ui', target: '' }],
  },
  tooltip: {
    name: 'tooltip',
    description: 'Hover tooltip component',
    type: 'registry:ui',
    component: Tooltip,
    files: [{ path: 'components/ui/tooltip.tsx', type: 'registry:ui', target: '' }],
  },
  popover: {
    name: 'popover',
    description: 'Floating content panel',
    type: 'registry:ui',
    component: Popover,
    files: [{ path: 'components/ui/popover.tsx', type: 'registry:ui', target: '' }],
  },
  collapse: {
    name: 'collapse',
    description: 'Collapsible content toggle',
    type: 'registry:ui',
    component: Collapse,
    files: [{ path: 'components/ui/collapse.tsx', type: 'registry:ui', target: '' }],
  },
  drawer: {
    name: 'drawer',
    description: 'Sliding panel component',
    type: 'registry:ui',
    component: Drawer,
    files: [{ path: 'components/ui/drawer.tsx', type: 'registry:ui', target: '' }],
  },
  search: {
    name: 'search',
    description: 'Search input component',
    type: 'registry:ui',
    component: Search,
    files: [{ path: 'components/ui/search.tsx', type: 'registry:ui', target: '' }],
  },
  stepper: {
    name: 'stepper',
    description: 'Step progress indicator',
    type: 'registry:ui',
    component: Stepper,
    files: [{ path: 'components/ui/stepper.tsx', type: 'registry:ui', target: '' }],
  },
  skeleton: {
    name: 'skeleton',
    description: 'Loading placeholder animation',
    type: 'registry:ui',
    component: Skeleton,
    files: [{ path: 'components/ui/skeleton.tsx', type: 'registry:ui', target: '' }],
  },
  divider: {
    name: 'divider',
    description: 'Visual content divider',
    type: 'registry:ui',
    component: Divider,
    files: [{ path: 'components/ui/divider.tsx', type: 'registry:ui', target: '' }],
  },
  button: {
    name: 'button',
    description: 'A reusable button component with multiple variants and sizes',
    type: 'registry:ui',
    component: Button,
    files: [{ path: 'components/ui/button.tsx', type: 'registry:ui', target: '' }],
  },
  body1: {
    name: 'body1',
    description: 'Body typography component for regular text',
    type: 'registry:ui',
    component: Body1,
    files: [{ path: 'components/ui/typography.tsx', type: 'registry:ui', target: '' }],
  },
  body2: {
    name: 'body2',
    description: 'Body typography component for secondary text',
    type: 'registry:ui',
    component: Body2,
    files: [{ path: 'components/ui/typography.tsx', type: 'registry:ui', target: '' }],
  },
  body3: {
    name: 'body3',
    description: 'Body typography component for small text',
    type: 'registry:ui',
    component: Body3,
    files: [{ path: 'components/ui/typography.tsx', type: 'registry:ui', target: '' }],
  },
  display1: {
    name: 'display1',
    description: 'Large display typography for hero sections',
    type: 'registry:ui',
    component: Display1,
    files: [{ path: 'components/ui/typography.tsx', type: 'registry:ui', target: '' }],
  },
  display2: {
    name: 'display2',
    description: 'Display typography for large headings',
    type: 'registry:ui',
    component: Display2,
    files: [{ path: 'components/ui/typography.tsx', type: 'registry:ui', target: '' }],
  },
  display3: {
    name: 'display3',
    description: 'Display typography for medium-large headings',
    type: 'registry:ui',
    component: Display3,
    files: [{ path: 'components/ui/typography.tsx', type: 'registry:ui', target: '' }],
  },
  display4: {
    name: 'display4',
    description: 'Display typography for prominent headings',
    type: 'registry:ui',
    component: Display4,
    files: [{ path: 'components/ui/typography.tsx', type: 'registry:ui', target: '' }],
  },
  display5: {
    name: 'display5',
    description: 'Display typography for section headings',
    type: 'registry:ui',
    component: Display5,
    files: [{ path: 'components/ui/typography.tsx', type: 'registry:ui', target: '' }],
  },
  display6: {
    name: 'display6',
    description: 'Display typography for smaller display headings',
    type: 'registry:ui',
    component: Display6,
    files: [{ path: 'components/ui/typography.tsx', type: 'registry:ui', target: '' }],
  },
  headline1: {
    name: 'headline1',
    description: 'Headline typography for main page headings',
    type: 'registry:ui',
    component: Headline1,
    files: [{ path: 'components/ui/typography.tsx', type: 'registry:ui', target: '' }],
  },
  headline2: {
    name: 'headline2',
    description: 'Headline typography for section headings',
    type: 'registry:ui',
    component: Headline2,
    files: [{ path: 'components/ui/typography.tsx', type: 'registry:ui', target: '' }],
  },
  headline3: {
    name: 'headline3',
    description: 'Headline typography for subsection headings',
    type: 'registry:ui',
    component: Headline3,
    files: [{ path: 'components/ui/typography.tsx', type: 'registry:ui', target: '' }],
  },
  headline4: {
    name: 'headline4',
    description: 'Headline typography for card headings',
    type: 'registry:ui',
    component: Headline4,
    files: [{ path: 'components/ui/typography.tsx', type: 'registry:ui', target: '' }],
  },
  headline5: {
    name: 'headline5',
    description: 'Headline typography for component headings',
    type: 'registry:ui',
    component: Headline5,
    files: [{ path: 'components/ui/typography.tsx', type: 'registry:ui', target: '' }],
  },
  headline6: {
    name: 'headline6',
    description: 'Headline typography for small headings',
    type: 'registry:ui',
    component: Headline6,
    files: [{ path: 'components/ui/typography.tsx', type: 'registry:ui', target: '' }],
  },
  label1: {
    name: 'label1',
    description: 'Label typography for button and form text',
    type: 'registry:ui',
    component: Label1,
    files: [{ path: 'components/ui/typography.tsx', type: 'registry:ui', target: '' }],
  },
  label2: {
    name: 'label2',
    description: 'Label typography for small buttons and tags',
    type: 'registry:ui',
    component: Label2,
    files: [{ path: 'components/ui/typography.tsx', type: 'registry:ui', target: '' }],
  },
  label3: {
    name: 'label3',
    description: 'Label typography for tiny labels and captions',
    type: 'registry:ui',
    component: Label3,
    files: [{ path: 'components/ui/typography.tsx', type: 'registry:ui', target: '' }],
  },
  title1: {
    name: 'title1',
    description: 'Title typography for list items and card titles',
    type: 'registry:ui',
    component: Title1,
    files: [{ path: 'components/ui/typography.tsx', type: 'registry:ui', target: '' }],
  },
  title2: {
    name: 'title2',
    description: 'Title typography for buttons and form labels',
    type: 'registry:ui',
    component: Title2,
    files: [{ path: 'components/ui/typography.tsx', type: 'registry:ui', target: '' }],
  },
  title3: {
    name: 'title3',
    description: 'Title typography for compact headings',
    type: 'registry:ui',
    component: Title3,
    files: [{ path: 'components/ui/typography.tsx', type: 'registry:ui', target: '' }],
  },

  // ── Typography examples ────────────────────────────────────────
  H1: {
    name: 'H1',
    description: 'Heading 1 example',
    type: 'registry:example',
    component: TypographyH1,
    code: `import { Headline1 } from '@/components/ui/typography';

export default function Component() {
  return <Headline1>Taxing Laughter: The Joke Tax Chronicles</Headline1>;
}`,
    files: [
      { path: 'components/examples/typography-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  H2: {
    name: 'H2',
    description: 'Heading 2 example',
    type: 'registry:example',
    component: TypographyH2,
    code: `import { Headline2 } from '@/components/ui/typography';

export default function Component() {
  return <Headline2>The People of the Kingdom</Headline2>;
}`,
    files: [
      { path: 'components/examples/typography-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  H3: {
    name: 'H3',
    description: 'Heading 3 example',
    type: 'registry:example',
    component: TypographyH3,
    code: `import { Headline3 } from '@/components/ui/typography';

export default function Component() {
  return <Headline3>The Joke Tax</Headline3>;
}`,
    files: [
      { path: 'components/examples/typography-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  Paragraph: {
    name: 'Paragraph',
    description: 'Paragraph example',
    type: 'registry:example',
    component: TypographyP,
    code: `import { Body1 } from '@/components/ui/typography';

export default function Component() {
  return (
    <Body1>
      The king, seeing how much happier his subjects were, realized the error of
      his ways and repealed the joke tax.
    </Body1>
  );
}`,
    files: [
      { path: 'components/examples/typography-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  Blockquote: {
    name: 'Blockquote',
    description: 'Blockquote example',
    type: 'registry:example',
    component: TypographyBlockquote,
    code: `import { Body1 } from '@/components/ui/typography';

export default function Component() {
  return (
    <blockquote className="border-l-4 border-zinc-300 pl-4 italic dark:border-zinc-700">
      <Body1>
        "After all," he said, "everyone enjoys a good joke, so it's only fair
        that they should pay for the privilege."
      </Body1>
    </blockquote>
  );
}`,
    files: [
      { path: 'components/examples/typography-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  Table: {
    name: 'Table',
    description: 'Table example',
    type: 'registry:example',
    component: TypographyTable,
    code: `import { Title2, Body2 } from '@/components/ui/typography';

export default function Component() {
  return (
    <div className="w-full overflow-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b">
            <th className="h-12 px-4 text-left align-middle font-medium">
              <Title2>King's Treasury</Title2>
            </th>
            <th className="h-12 px-4 text-left align-middle font-medium">
              <Title2>People's happiness</Title2>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b">
            <td className="p-4 align-middle"><Body2>Empty</Body2></td>
            <td className="p-4 align-middle"><Body2>Overflowing</Body2></td>
          </tr>
          <tr className="border-b">
            <td className="p-4 align-middle"><Body2>Modest</Body2></td>
            <td className="p-4 align-middle"><Body2>Satisfied</Body2></td>
          </tr>
          <tr>
            <td className="p-4 align-middle"><Body2>Full</Body2></td>
            <td className="p-4 align-middle"><Body2>Ecstatic</Body2></td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/typography-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  List: {
    name: 'List',
    description: 'List example',
    type: 'registry:example',
    component: TypographyList,
    code: `import { Body2 } from '@/components/ui/typography';

export default function Component() {
  return (
    <ul className="ml-6 list-disc [&>li]:mt-2">
      <li><Body2>1st level of puns: 5 gold coins</Body2></li>
      <li><Body2>2nd level of jokes: 10 gold coins</Body2></li>
      <li><Body2>3rd level of one-liners: 20 gold coins</Body2></li>
    </ul>
  );
}`,
    files: [
      { path: 'components/examples/typography-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  'Inline Code': {
    name: 'Inline Code',
    description: 'Inline code example',
    type: 'registry:example',
    component: TypographyInlineCode,
    code: `import { Body1 } from '@/components/ui/typography';

export default function Component() {
  return (
    <Body1>
      Run the following command:{' '}
      <code className="relative rounded bg-zinc-100 px-[0.3rem] py-[0.2rem] font-mono text-sm font-semibold dark:bg-zinc-800">
        npm install
      </code>
    </Body1>
  );
}`,
    files: [
      { path: 'components/examples/typography-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  Lead: {
    name: 'Lead',
    description: 'Lead text example',
    type: 'registry:example',
    component: TypographyLead,
    code: `import { Display3 } from '@/components/ui/typography';

export default function Component() {
  return (
    <Display3 className="text-muted-foreground">
      A modal dialog that interrupts the user with important content and expects a response.
    </Display3>
  );
}`,
    files: [
      { path: 'components/examples/typography-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  Large: {
    name: 'Large',
    description: 'Large text example',
    type: 'registry:example',
    component: TypographyLarge,
    code: `import { Title1 } from '@/components/ui/typography';

export default function Component() {
  return <Title1>Are you absolutely sure?</Title1>;
}`,
    files: [
      { path: 'components/examples/typography-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  Small: {
    name: 'Small',
    description: 'Small text example',
    type: 'registry:example',
    component: TypographySmall,
    code: `import { Label1 } from '@/components/ui/typography';

export default function Component() {
  return <Label1>Email address</Label1>;
}`,
    files: [
      { path: 'components/examples/typography-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  Muted: {
    name: 'Muted',
    description: 'Muted text example',
    type: 'registry:example',
    component: TypographyMuted,
    code: `import { Body2 } from '@/components/ui/typography';

export default function Component() {
  return <Body2 className="text-muted-foreground">Enter your email address.</Body2>;
}`,
    files: [
      { path: 'components/examples/typography-demo.tsx', type: 'registry:example', target: '' },
    ],
  },

  // ── Tag examples ────────────────────────────────────────────
  TagDefault: {
    name: 'TagDefault',
    description: 'Default tag example',
    type: 'registry:example',
    component: TagDefault,
    code: `import { Tag } from '@/components/ui/tag';

export default function Component() {
  return <Tag>Tag</Tag>;
}`,
    files: [{ path: 'components/examples/tag-demo.tsx', type: 'registry:example', target: '' }],
  },
  TagTonal: {
    name: 'TagTonal',
    description: 'Tonal tags in six colours',
    type: 'registry:example',
    component: TagTonal,
    code: `import { Tag } from '@/components/ui/tag';

export default function Component() {
  return (
    <div className="flex flex-wrap gap-2">
      <Tag variant="tonal" color="primary">Primary</Tag>
      <Tag variant="tonal" color="success">Success</Tag>
      <Tag variant="tonal" color="warning">Warning</Tag>
      <Tag variant="tonal" color="error">Error</Tag>
      <Tag variant="tonal" color="info">Info</Tag>
      <Tag variant="tonal" color="neutral">Neutral</Tag>
    </div>
  );
}`,
    files: [{ path: 'components/examples/tag-demo.tsx', type: 'registry:example', target: '' }],
  },
  TagFilled: {
    name: 'TagFilled',
    description: 'Filled tags in six colours',
    type: 'registry:example',
    component: TagFilled,
    code: `import { Tag } from '@/components/ui/tag';

export default function Component() {
  return (
    <div className="flex flex-wrap gap-2">
      <Tag variant="filled" color="primary">Primary</Tag>
      <Tag variant="filled" color="success">Success</Tag>
      <Tag variant="filled" color="warning">Warning</Tag>
      <Tag variant="filled" color="error">Error</Tag>
      <Tag variant="filled" color="info">Info</Tag>
      <Tag variant="filled" color="neutral">Neutral</Tag>
    </div>
  );
}`,
    files: [{ path: 'components/examples/tag-demo.tsx', type: 'registry:example', target: '' }],
  },
  TagOutline: {
    name: 'TagOutline',
    description: 'Outline tags in six colours',
    type: 'registry:example',
    component: TagOutline,
    code: `import { Tag } from '@/components/ui/tag';

export default function Component() {
  return (
    <div className="flex flex-wrap gap-2">
      <Tag variant="outline" color="primary">Primary</Tag>
      <Tag variant="outline" color="success">Success</Tag>
      <Tag variant="outline" color="warning">Warning</Tag>
      <Tag variant="outline" color="error">Error</Tag>
      <Tag variant="outline" color="info">Info</Tag>
      <Tag variant="outline" color="neutral">Neutral</Tag>
    </div>
  );
}`,
    files: [{ path: 'components/examples/tag-demo.tsx', type: 'registry:example', target: '' }],
  },
  TagText: {
    name: 'TagText',
    description: 'Text tags in six colours',
    type: 'registry:example',
    component: TagText,
    code: `import { Tag } from '@/components/ui/tag';

export default function Component() {
  return (
    <div className="flex flex-wrap gap-2">
      <Tag variant="text" color="primary">Primary</Tag>
      <Tag variant="text" color="success">Success</Tag>
      <Tag variant="text" color="warning">Warning</Tag>
      <Tag variant="text" color="error">Error</Tag>
      <Tag variant="text" color="info">Info</Tag>
      <Tag variant="text" color="neutral">Neutral</Tag>
    </div>
  );
}`,
    files: [{ path: 'components/examples/tag-demo.tsx', type: 'registry:example', target: '' }],
  },
  TagSizes: {
    name: 'TagSizes',
    description: 'Tags in size m (default) and s',
    type: 'registry:example',
    component: TagSizes,
    code: `import { Tag } from '@/components/ui/tag';

export default function Component() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Tag>Medium</Tag>
      <Tag size="s">Small</Tag>
    </div>
  );
}`,
    files: [{ path: 'components/examples/tag-demo.tsx', type: 'registry:example', target: '' }],
  },
  TagShapes: {
    name: 'TagShapes',
    description: 'Rectangular and pill tags',
    type: 'registry:example',
    component: TagShapes,
    code: `import { Tag } from '@/components/ui/tag';

export default function Component() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Tag>Rectangular</Tag>
      <Tag shape="pill">Pill</Tag>
      <Tag shape="pill" variant="filled" color="success">Approved</Tag>
      <Tag shape="pill" variant="outline" color="info" size="s">Small pill</Tag>
    </div>
  );
}`,
    files: [{ path: 'components/examples/tag-demo.tsx', type: 'registry:example', target: '' }],
  },
  TagWithIcon: {
    name: 'TagWithIcon',
    description: 'Tonal tags with a leading icon',
    type: 'registry:example',
    component: TagWithIcon,
    code: `import { Box } from 'lucide-react';

import { Tag } from '@/components/ui/tag';

export default function Component() {
  return (
    <div className="flex flex-wrap gap-2">
      <Tag color="primary"><Box aria-hidden="true" />Primary</Tag>
      <Tag color="success"><Box aria-hidden="true" />Success</Tag>
      <Tag color="warning"><Box aria-hidden="true" />Warning</Tag>
      <Tag color="error"><Box aria-hidden="true" />Error</Tag>
      <Tag color="info"><Box aria-hidden="true" />Info</Tag>
      <Tag color="neutral"><Box aria-hidden="true" />Neutral</Tag>
    </div>
  );
}`,
    files: [{ path: 'components/examples/tag-demo.tsx', type: 'registry:example', target: '' }],
  },

  // ── Badge examples ────────────────────────────────────────────
  BadgeDefault: {
    name: 'BadgeDefault',
    description: 'Default badge example',
    type: 'registry:example',
    component: BadgeDefault,
    code: `import { Badge } from '@/components/ui/badge';

export default function Component() {
  return <Badge label="New activity" />;
}`,
    files: [{ path: 'components/examples/badge-demo.tsx', type: 'registry:example', target: '' }],
  },
  BadgeDot: {
    name: 'BadgeDot',
    description: 'Dot badges in eight colours',
    type: 'registry:example',
    component: BadgeDot,
    code: `import { Badge } from '@/components/ui/badge';

export default function Component() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Badge type="dot" color="primary" label="primary status" />
      <Badge type="dot" color="secondary" label="secondary status" />
      <Badge type="dot" color="tertiary" label="tertiary status" />
      <Badge type="dot" color="success" label="success status" />
      <Badge type="dot" color="warning" label="warning status" />
      <Badge type="dot" color="danger" label="danger status" />
      <Badge type="dot" color="info" label="info status" />
      <Badge type="dot" color="neutral" label="neutral status" />
    </div>
  );
}`,
    files: [{ path: 'components/examples/badge-demo.tsx', type: 'registry:example', target: '' }],
  },
  BadgeDigit: {
    name: 'BadgeDigit',
    description: 'Digit badges in eight colours',
    type: 'registry:example',
    component: BadgeDigit,
    code: `import { Badge } from '@/components/ui/badge';

export default function Component() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Badge type="digit" color="primary" label="3 primary updates">3</Badge>
      <Badge type="digit" color="secondary" label="3 secondary updates">3</Badge>
      <Badge type="digit" color="tertiary" label="3 tertiary updates">3</Badge>
      <Badge type="digit" color="success" label="3 success updates">3</Badge>
      <Badge type="digit" color="warning" label="3 warning updates">3</Badge>
      <Badge type="digit" color="danger" label="3 danger updates">3</Badge>
      <Badge type="digit" color="info" label="3 info updates">3</Badge>
      <Badge type="digit" color="neutral" label="3 neutral updates">3</Badge>
      <Badge type="digit" label="99+ updates">99+</Badge>
    </div>
  );
}`,
    files: [{ path: 'components/examples/badge-demo.tsx', type: 'registry:example', target: '' }],
  },
  BadgeIcon: {
    name: 'BadgeIcon',
    description: 'Icon badges in eight colours',
    type: 'registry:example',
    component: BadgeIcon,
    code: `import { Check } from 'lucide-react';

import { Badge } from '@/components/ui/badge';

export default function Component() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Badge type="icon" color="primary" label="primary confirmed"><Check aria-hidden /></Badge>
      <Badge type="icon" color="secondary" label="secondary confirmed"><Check aria-hidden /></Badge>
      <Badge type="icon" color="tertiary" label="tertiary confirmed"><Check aria-hidden /></Badge>
      <Badge type="icon" color="success" label="success confirmed"><Check aria-hidden /></Badge>
      <Badge type="icon" color="warning" label="warning confirmed"><Check aria-hidden /></Badge>
      <Badge type="icon" color="danger" label="danger confirmed"><Check aria-hidden /></Badge>
      <Badge type="icon" color="info" label="info confirmed"><Check aria-hidden /></Badge>
      <Badge type="icon" color="neutral" label="neutral confirmed"><Check aria-hidden /></Badge>
    </div>
  );
}`,
    files: [{ path: 'components/examples/badge-demo.tsx', type: 'registry:example', target: '' }],
  },
  BadgeSizes: {
    name: 'BadgeSizes',
    description: 'Badge sizes s, m and l',
    type: 'registry:example',
    component: BadgeSizes,
    code: `import { Check } from 'lucide-react';

import { Badge } from '@/components/ui/badge';

export default function Component() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      {(['s', 'm', 'l'] as const).map((size) => (
        <div key={size} className="flex items-center gap-4">
          <Badge type="dot" size={size} label={'Dot, size ' + size} />
          <Badge type="digit" size={size} label={'5 updates, size ' + size}>5</Badge>
          <Badge type="icon" size={size} label={'Done, size ' + size}>
            <Check aria-hidden />
          </Badge>
        </div>
      ))}
    </div>
  );
}`,
    files: [{ path: 'components/examples/badge-demo.tsx', type: 'registry:example', target: '' }],
  },
  BadgeAttached: {
    name: 'BadgeAttached',
    description: 'Badges attached to icon buttons',
    type: 'registry:example',
    component: BadgeAttached,
    code: `import { Bell, Mail } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default function Component() {
  return (
    <div className="flex items-center gap-8">
      <div className="relative inline-flex">
        <Button variant="outline" size="m" iconButton aria-label="Notifications">
          <Bell />
        </Button>
        <Badge type="digit" color="danger" label="5 unread notifications" className="absolute -top-1 -right-1">
          5
        </Badge>
      </div>
      <div className="relative inline-flex">
        <Button variant="outline" size="m" iconButton aria-label="Inbox">
          <Mail />
        </Button>
        <Badge type="dot" color="danger" size="l" label="Unread messages" className="absolute top-0 right-0" />
      </div>
    </div>
  );
}`,
    files: [{ path: 'components/examples/badge-demo.tsx', type: 'registry:example', target: '' }],
  },

  // ── Alert examples ────────────────────────────────────────────
  AlertDefault: {
    name: 'AlertDefault',
    description: 'Default alert example',
    type: 'registry:example',
    component: AlertDefault,
    code: `import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';

export default function Component() {
  return (
    <Alert status="info">
      <AlertTitle>Heads up!</AlertTitle>
      <AlertDescription>You can add components to your app using the cli.</AlertDescription>
    </Alert>
  );
}`,
    files: [{ path: 'components/examples/alert-demo.tsx', type: 'registry:example', target: '' }],
  },
  AlertStatuses: {
    name: 'AlertStatuses',
    description: 'Info, success, warning and error alerts',
    type: 'registry:example',
    component: AlertStatuses,
    code: `import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';

export default function Component() {
  return (
    <div className="flex w-full flex-col gap-4">
      <Alert status="info">
        <AlertTitle>Information</AlertTitle>
        <AlertDescription>Detailed information regarding the info status message.</AlertDescription>
      </Alert>
      <Alert status="success">
        <AlertTitle>Success</AlertTitle>
        <AlertDescription>Detailed information regarding the success status message.</AlertDescription>
      </Alert>
      <Alert status="warning">
        <AlertTitle>Warning</AlertTitle>
        <AlertDescription>Detailed information regarding the warning status message.</AlertDescription>
      </Alert>
      <Alert status="error">
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>Detailed information regarding the error status message.</AlertDescription>
      </Alert>
    </div>
  );
}`,
    files: [{ path: 'components/examples/alert-demo.tsx', type: 'registry:example', target: '' }],
  },
  AlertDismissible: {
    name: 'AlertDismissible',
    description: 'Alert with a close button',
    type: 'registry:example',
    component: AlertDismissible,
    code: `import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';

export default function Component() {
  return (
    <Alert status="warning" dismissible>
      <AlertTitle>Session expiring</AlertTitle>
      <AlertDescription>You will be signed out in two minutes.</AlertDescription>
    </Alert>
  );
}`,
    files: [{ path: 'components/examples/alert-demo.tsx', type: 'registry:example', target: '' }],
  },
  AlertControlled: {
    name: 'AlertControlled',
    description: 'Controlled alert visibility',
    type: 'registry:example',
    component: AlertControlled,
    code: `import { useState } from 'react';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

export default function Component() {
  const [open, setOpen] = useState(true);

  return (
    <div className="flex w-full flex-col items-start gap-4">
      <Button size="s" variant="outline" onClick={() => setOpen(true)} disabled={open}>
        Show alert
      </Button>
      <Alert status="success" dismissible open={open} onOpenChange={setOpen}>
        <AlertTitle>Application submitted</AlertTitle>
        <AlertDescription>Reference number MH-2026-44815.</AlertDescription>
      </Alert>
    </div>
  );
}`,
    files: [{ path: 'components/examples/alert-demo.tsx', type: 'registry:example', target: '' }],
  },
  AlertWithActions: {
    name: 'AlertWithActions',
    description: 'Alert with an action link',
    type: 'registry:example',
    component: AlertWithActions,
    code: `import { Alert, AlertActions, AlertDescription, AlertLink, AlertTitle } from '@/components/ui/alert';

export default function Component() {
  return (
    <Alert status="info" dismissible>
      <AlertTitle>New version available</AlertTitle>
      <AlertActions>
        <AlertLink href="#">Update now</AlertLink>
      </AlertActions>
      <AlertDescription>Update to get the latest forms and fixes.</AlertDescription>
    </Alert>
  );
}`,
    files: [{ path: 'components/examples/alert-demo.tsx', type: 'registry:example', target: '' }],
  },
  AlertWithProgress: {
    name: 'AlertWithProgress',
    description: 'Alert with a progress bar',
    type: 'registry:example',
    component: AlertWithProgress,
    code: `import { Alert, AlertDescription, AlertProgress, AlertTitle } from '@/components/ui/alert';

export default function Component() {
  return (
    <Alert status="info">
      <AlertTitle>Uploading documents</AlertTitle>
      <AlertDescription>Please keep this tab open until the upload finishes.</AlertDescription>
      <AlertProgress value={64} />
    </Alert>
  );
}`,
    files: [{ path: 'components/examples/alert-demo.tsx', type: 'registry:example', target: '' }],
  },
  AlertWithFooter: {
    name: 'AlertWithFooter',
    description: 'Alert with footer buttons',
    type: 'registry:example',
    component: AlertWithFooter,
    code: `import { Alert, AlertDescription, AlertFooter, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

export default function Component() {
  return (
    <Alert status="error" dismissible>
      <AlertTitle>Payment failed</AlertTitle>
      <AlertDescription>Your bank declined the transaction. No money was deducted.</AlertDescription>
      <AlertFooter>
        <Button size="s" variant="outline">Try again</Button>
        <Button size="s" variant="text">Contact support</Button>
      </AlertFooter>
    </Alert>
  );
}`,
    files: [{ path: 'components/examples/alert-demo.tsx', type: 'registry:example', target: '' }],
  },
  AlertSystem: {
    name: 'AlertSystem',
    description: 'System banner alerts',
    type: 'registry:example',
    component: AlertSystem,
    code: `import {
  Alert, AlertActions, AlertContent, AlertDescription, AlertLink, AlertTitle,
} from '@/components/ui/alert';

export default function Component() {
  return (
    <Alert type="system" status="info" dismissible>
      <AlertContent>
        <AlertTitle>Scheduled maintenance</AlertTitle>
        <AlertDescription>The portal will be offline on Sunday from 1 to 3 AM.</AlertDescription>
      </AlertContent>
      <AlertActions>
        <AlertLink href="#">Learn more</AlertLink>
      </AlertActions>
    </Alert>
  );
}`,
    files: [{ path: 'components/examples/alert-demo.tsx', type: 'registry:example', target: '' }],
  },
  AlertSystemLayouts: {
    name: 'AlertSystemLayouts',
    description: 'Centre, wide and narrow system layouts',
    type: 'registry:example',
    component: AlertSystemLayouts,
    code: `import {
  Alert, AlertActions, AlertContent, AlertDescription, AlertLink, AlertTitle,
} from '@/components/ui/alert';

export default function Component() {
  return (
    <div className="flex w-full flex-col gap-4">
      <Alert type="system" status="info" layout="center" dismissible>
        <AlertContent>
          <AlertTitle>Centre</AlertTitle>
          <AlertDescription>Content is centred in the banner.</AlertDescription>
          <AlertLink href="#">Learn more</AlertLink>
        </AlertContent>
      </Alert>
      <Alert type="system" status="warning" layout="wide" dismissible>
        <AlertContent>
          <AlertTitle>Wide</AlertTitle>
          <AlertDescription>Content is inset 8.33% from the left edge.</AlertDescription>
        </AlertContent>
        <AlertActions>
          <AlertLink href="#">Learn more</AlertLink>
        </AlertActions>
      </Alert>
      <Alert type="system" status="success" layout="narrow" dismissible>
        <AlertContent>
          <AlertTitle>Narrow</AlertTitle>
          <AlertDescription>Content is inset 25% on both sides.</AlertDescription>
        </AlertContent>
      </Alert>
    </div>
  );
}`,
    files: [{ path: 'components/examples/alert-demo.tsx', type: 'registry:example', target: '' }],
  },
  AlertToast: {
    name: 'AlertToast',
    description: 'Toasts through ToastProvider and useToast',
    type: 'registry:example',
    component: AlertToast,
    code: `import { AlertLink, ToastProvider, useToast } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

function ToastButtons() {
  const { toast, update } = useToast();

  const showError = () =>
    toast({
      status: 'error',
      title: 'Upload failed',
      description: 'The file exceeds the 5 MB limit.',
      // Toasts with actions stay until dismissed, so keyboard users can reach Retry (F8).
      actions: <AlertLink href="#">Retry</AlertLink>,
    });

  const showUpload = () => {
    const id = toast({ title: 'Uploading documents', progress: 0, duration: 0 });
    // Later, as the upload reports progress:
    update(id, { progress: 64 });
  };

  return (
    <div className="flex gap-2">
      <Button variant="outline" onClick={showError}>
        Toast with action
      </Button>
      <Button variant="outline" onClick={showUpload}>
        Toast with progress
      </Button>
    </div>
  );
}

export default function Component() {
  return (
    <ToastProvider position="top-right">
      <ToastButtons />
    </ToastProvider>
  );
}`,
    files: [{ path: 'components/examples/alert-demo.tsx', type: 'registry:example', target: '' }],
  },

  // ── Breadcrumb examples ───────────────────────────────────────
  BreadcrumbDefault: {
    name: 'BreadcrumbDefault',
    description: 'Default breadcrumb example',
    type: 'registry:example',
    component: BreadcrumbDefault,
    code: `import {
  Breadcrumb, BreadcrumbList, BreadcrumbItem,
  BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

export default function Component() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem><BreadcrumbLink href="#">Home</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbLink href="#">Components</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbPage>Breadcrumb</BreadcrumbPage></BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}`,
    files: [
      { path: 'components/examples/breadcrumb-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  BreadcrumbCustomSeparator: {
    name: 'BreadcrumbCustomSeparator',
    description: 'Breadcrumb with custom separator',
    type: 'registry:example',
    component: BreadcrumbCustomSeparator,
    code: `import { Slash } from 'lucide-react';
import {
  Breadcrumb, BreadcrumbList, BreadcrumbItem,
  BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

export default function Component() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem><BreadcrumbLink href="#">Home</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator><Slash className="size-3.5" /></BreadcrumbSeparator>
        <BreadcrumbItem><BreadcrumbLink href="#">Components</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator><Slash className="size-3.5" /></BreadcrumbSeparator>
        <BreadcrumbItem><BreadcrumbPage>Breadcrumb</BreadcrumbPage></BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}`,
    files: [
      { path: 'components/examples/breadcrumb-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  BreadcrumbWithEllipsis: {
    name: 'BreadcrumbWithEllipsis',
    description: 'Breadcrumb with ellipsis',
    type: 'registry:example',
    component: BreadcrumbWithEllipsis,
    code: `import {
  Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink,
  BreadcrumbPage, BreadcrumbSeparator, BreadcrumbEllipsis,
} from '@/components/ui/breadcrumb';

export default function Component() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem><BreadcrumbLink href="#">Home</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbEllipsis /></BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbLink href="#">Components</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbPage>Breadcrumb</BreadcrumbPage></BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}`,
    files: [
      { path: 'components/examples/breadcrumb-demo.tsx', type: 'registry:example', target: '' },
    ],
  },

  // ── Spinner examples ──────────────────────────────────────────
  SpinnerDefault: {
    name: 'SpinnerDefault',
    description: 'Default spinner example',
    type: 'registry:example',
    component: SpinnerDefault,
    code: `import { Spinner } from '@/components/ui/spinner';

export default function Component() {
  return <Spinner />;
}`,
    files: [{ path: 'components/examples/spinner-demo.tsx', type: 'registry:example', target: '' }],
  },
  SpinnerVariants: {
    name: 'SpinnerVariants',
    description: 'Spinner styles example',
    type: 'registry:example',
    component: SpinnerVariants,
    code: `import { Spinner } from '@/components/ui/spinner';

export default function Component() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Spinner variant="full" />
      <Spinner variant="partial" />
      <Spinner variant="split" />
    </div>
  );
}`,
    files: [{ path: 'components/examples/spinner-demo.tsx', type: 'registry:example', target: '' }],
  },
  SpinnerColors: {
    name: 'SpinnerColors',
    description: 'Spinner colors example',
    type: 'registry:example',
    component: SpinnerColors,
    code: `import { Spinner } from '@/components/ui/spinner';

export default function Component() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Spinner color="primary" />
      <Spinner color="danger" />
      <div className="inline-flex rounded-lg bg-neutral-900 p-3 dark:bg-neutral-50">
        <Spinner color="inverse" />
      </div>
    </div>
  );
}`,
    files: [{ path: 'components/examples/spinner-demo.tsx', type: 'registry:example', target: '' }],
  },
  SpinnerSizes: {
    name: 'SpinnerSizes',
    description: 'Spinner sizes example',
    type: 'registry:example',
    component: SpinnerSizes,
    code: `import { Spinner } from '@/components/ui/spinner';

export default function Component() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Spinner size="xs" />
      <Spinner size="s" />
      <Spinner size="m" />
      <Spinner size="l" />
      <Spinner size="xl" />
    </div>
  );
}`,
    files: [{ path: 'components/examples/spinner-demo.tsx', type: 'registry:example', target: '' }],
  },

  // ── Progress examples ─────────────────────────────────────────
  ProgressDefault: {
    name: 'ProgressDefault',
    description: 'Default progress example',
    type: 'registry:example',
    component: ProgressDefault,
    code: `import { Progress } from '@/components/ui/progress';

export default function Component() {
  return <Progress value={60} />;
}`,
    files: [
      { path: 'components/examples/progress-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  ProgressWithLabel: {
    name: 'ProgressWithLabel',
    description: 'Progress with label example',
    type: 'registry:example',
    component: ProgressWithLabel,
    code: `import { Progress } from '@/components/ui/progress';

export default function Component() {
  return <Progress value={60} showLabel height="1.25rem" />;
}`,
    files: [
      { path: 'components/examples/progress-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  ProgressThemes: {
    name: 'ProgressThemes',
    description: 'Progress themes example',
    type: 'registry:example',
    component: ProgressThemes,
    code: `import { Progress, ProgressBar } from '@/components/ui/progress';

export default function Component() {
  return (
    <div className="flex w-full flex-col gap-4">
      <Progress value={20}><ProgressBar theme="primary" value={20} /></Progress>
      <Progress value={40}><ProgressBar theme="success" value={40} /></Progress>
      <Progress value={60}><ProgressBar theme="warning" value={60} /></Progress>
      <Progress value={80}><ProgressBar theme="danger" value={80} /></Progress>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/progress-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  ProgressStriped: {
    name: 'ProgressStriped',
    description: 'Striped progress example',
    type: 'registry:example',
    component: ProgressStriped,
    code: `import { Progress, ProgressBar } from '@/components/ui/progress';

export default function Component() {
  return (
    <div className="flex w-full flex-col gap-4">
      <Progress value={30}><ProgressBar theme="primary" striped value={30} /></Progress>
      <Progress value={50}><ProgressBar theme="success" striped value={50} /></Progress>
      <Progress value={70}><ProgressBar theme="warning" striped animated value={70} /></Progress>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/progress-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  ProgressMultiple: {
    name: 'ProgressMultiple',
    description: 'Multiple progress bars example',
    type: 'registry:example',
    component: ProgressMultiple,
    code: `import { Progress, ProgressBar } from '@/components/ui/progress';

export default function Component() {
  return (
    <Progress value={100}>
      <ProgressBar theme="primary" value={30} />
      <ProgressBar theme="success" value={20} />
      <ProgressBar theme="warning" value={15} />
    </Progress>
  );
}`,
    files: [
      { path: 'components/examples/progress-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  ProgressSizes: {
    name: 'ProgressSizes',
    description: 'Progress sizes example',
    type: 'registry:example',
    component: ProgressSizes,
    code: `import { Progress } from '@/components/ui/progress';

export default function Component() {
  return (
    <div className="flex w-full flex-col gap-4">
      <Progress value={50} height="0.25rem" />
      <Progress value={50} height="0.5rem" />
      <Progress value={50} height="1rem" />
      <Progress value={50} height="1.5rem" showLabel />
    </div>
  );
}`,
    files: [
      { path: 'components/examples/progress-demo.tsx', type: 'registry:example', target: '' },
    ],
  },

  // ── Chip examples ─────────────────────────────────────────────
  ChipDefault: {
    name: 'ChipDefault',
    description: 'Default chip example',
    type: 'registry:example',
    component: ChipDefault,
    code: `import { Chip } from '@/components/ui/chip';

export default function Component() {
  return <Chip>Label</Chip>;
}`,
    files: [{ path: 'components/examples/chip-demo.tsx', type: 'registry:example', target: '' }],
  },
  ChipTypes: {
    name: 'ChipTypes',
    description: 'Chip types example',
    type: 'registry:example',
    component: ChipTypes,
    code: `import { Chip } from '@/components/ui/chip';

export default function Component() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Chip type="filter">Filter</Chip>
      <Chip type="choice">Choice</Chip>
      <Chip type="input" onRemove={() => {}}>Input</Chip>
    </div>
  );
}`,
    files: [{ path: 'components/examples/chip-demo.tsx', type: 'registry:example', target: '' }],
  },
  ChipSizes: {
    name: 'ChipSizes',
    description: 'Chip sizes example',
    type: 'registry:example',
    component: ChipSizes,
    code: `import { Chip } from '@/components/ui/chip';

export default function Component() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Chip type="input" size="xs" onRemove={() => {}}>Extra small</Chip>
      <Chip type="input" size="s" onRemove={() => {}}>Small</Chip>
      <Chip type="input" size="m" onRemove={() => {}}>Medium</Chip>
    </div>
  );
}`,
    files: [{ path: 'components/examples/chip-demo.tsx', type: 'registry:example', target: '' }],
  },
  ChipWithIcon: {
    name: 'ChipWithIcon',
    description: 'Chip with icon example',
    type: 'registry:example',
    component: ChipWithIcon,
    code: `import { Star, User } from 'lucide-react';
import { Chip } from '@/components/ui/chip';

export default function Component() {
  return (
    <div className="flex flex-wrap gap-2">
      <Chip icon={<Star />}>Favourite</Chip>
      <Chip type="choice" icon={<User />}>User</Chip>
      <Chip type="input" icon={<User />} onRemove={() => {}}>Asha</Chip>
    </div>
  );
}`,
    files: [{ path: 'components/examples/chip-demo.tsx', type: 'registry:example', target: '' }],
  },
  ChipRemovable: {
    name: 'ChipRemovable',
    description: 'Removable input chips example',
    type: 'registry:example',
    component: ChipRemovable,
    code: `import { useState } from 'react';
import { Chip } from '@/components/ui/chip';

export default function Component() {
  const [items, setItems] = useState(['Delhi', 'Mumbai', 'Chennai']);

  return (
    <div className="flex flex-wrap gap-2">
      {items.map(item => (
        <Chip
          key={item}
          type="input"
          removeLabel={\`Remove \${item}\`}
          onRemove={() => setItems(prev => prev.filter(i => i !== item))}
        >
          {item}
        </Chip>
      ))}
    </div>
  );
}`,
    files: [{ path: 'components/examples/chip-demo.tsx', type: 'registry:example', target: '' }],
  },
  ChipDisabled: {
    name: 'ChipDisabled',
    description: 'Disabled chip example',
    type: 'registry:example',
    component: ChipDisabled,
    code: `import { Chip } from '@/components/ui/chip';

export default function Component() {
  return (
    <div className="flex flex-wrap gap-2">
      <Chip disabled>Filter</Chip>
      <Chip selected disabled>Selected filter</Chip>
      <Chip type="choice" disabled>Choice</Chip>
      <Chip type="choice" selected disabled>Selected choice</Chip>
      <Chip type="input" disabled onRemove={() => {}}>Input</Chip>
    </div>
  );
}`,
    files: [{ path: 'components/examples/chip-demo.tsx', type: 'registry:example', target: '' }],
  },
  ChipFilter: {
    name: 'ChipFilter',
    description: 'Filter chip group (multi select) example',
    type: 'registry:example',
    component: ChipFilter,
    code: `import { useState } from 'react';
import { Chip, ChipGroup } from '@/components/ui/chip';

export default function Component() {
  const [selected, setSelected] = useState<string[]>(['React']);

  return (
    <ChipGroup type="filter" aria-label="Frameworks" value={selected} onValueChange={setSelected} className="gap-2">
      {['React', 'Vue', 'Angular', 'Svelte'].map(label => (
        <Chip key={label} value={label}>
          {label}
        </Chip>
      ))}
    </ChipGroup>
  );
}`,
    files: [{ path: 'components/examples/chip-demo.tsx', type: 'registry:example', target: '' }],
  },
  ChipChoice: {
    name: 'ChipChoice',
    description: 'Choice chip group (single select) example',
    type: 'registry:example',
    component: ChipChoice,
    code: `import { useState } from 'react';
import { Chip, ChipGroup } from '@/components/ui/chip';

export default function Component() {
  const [value, setValue] = useState('Monthly');

  return (
    <ChipGroup type="choice" aria-label="Billing period" value={value} onValueChange={setValue} className="gap-2">
      {['Daily', 'Weekly', 'Monthly', 'Yearly'].map(label => (
        <Chip key={label} value={label}>
          {label}
        </Chip>
      ))}
    </ChipGroup>
  );
}`,
    files: [{ path: 'components/examples/chip-demo.tsx', type: 'registry:example', target: '' }],
  },
  ChipGroupCounts: {
    name: 'ChipGroupCounts',
    description: 'UX4G 3.4 chip groups with count badges',
    type: 'registry:example',
    component: ChipGroupCounts,
    code: `import { Chip, ChipGroup } from '@/components/ui/chip';

const STATUSES = [
  { label: 'All', count: 66 },
  { label: 'Pending', count: 14 },
  { label: 'Under review', count: 24 },
  { label: 'Rejected', count: 6 },
  { label: 'Completed', count: 12 },
];

export default function Component() {
  return (
    <div className="flex flex-col gap-6">
      <ChipGroup type="filter" aria-label="Application status" defaultValue={['Completed']}>
        {STATUSES.map(({ label, count }) => (
          <Chip key={label} value={label} count={count}>
            {label}
          </Chip>
        ))}
      </ChipGroup>
      <ChipGroup type="choice" aria-label="Show applications" defaultValue="Pending">
        {STATUSES.map(({ label, count }) => (
          <Chip key={label} value={label} count={count}>
            {label}
          </Chip>
        ))}
      </ChipGroup>
    </div>
  );
}`,
    files: [{ path: 'components/examples/chip-demo.tsx', type: 'registry:example', target: '' }],
  },
  ChipGroupScroll: {
    name: 'ChipGroupScroll',
    description: 'Chip group in a single scrolling row',
    type: 'registry:example',
    component: ChipGroupScroll,
    code: `import { Chip, ChipGroup } from '@/components/ui/chip';

export default function Component() {
  return (
    <div className="w-full max-w-xs">
      <ChipGroup type="choice" layout="scroll" aria-label="Category" defaultValue="All">
        {['All', 'Education', 'Health', 'Transport', 'Agriculture', 'Housing'].map(label => (
          <Chip key={label} value={label}>
            {label}
          </Chip>
        ))}
      </ChipGroup>
    </div>
  );
}`,
    files: [{ path: 'components/examples/chip-demo.tsx', type: 'registry:example', target: '' }],
  },

  // ── Accordion examples ────────────────────────────────────────
  AccordionDefault: {
    name: 'AccordionDefault',
    description: 'Default accordion example',
    type: 'registry:example',
    component: AccordionDefault,
    code: `import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';

export default function Component() {
  return (
    <Accordion type="single" collapsible className="w-full">
      <AccordionItem value="item-1">
        <AccordionTrigger>Is it accessible?</AccordionTrigger>
        <AccordionContent>Yes. It adheres to the WAI-ARIA design pattern.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-2">
        <AccordionTrigger>Is it styled?</AccordionTrigger>
        <AccordionContent>Yes. It comes with default styles that match the UX4G design system.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-3">
        <AccordionTrigger>Is it animated?</AccordionTrigger>
        <AccordionContent>Yes. It uses CSS animations for smooth transitions.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}`,
    files: [
      { path: 'components/examples/accordion-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  AccordionMultiple: {
    name: 'AccordionMultiple',
    description: 'Multiple accordion example',
    type: 'registry:example',
    component: AccordionMultiple,
    code: `import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';

export default function Component() {
  return (
    <Accordion type="multiple" className="w-full">
      <AccordionItem value="item-1">
        <AccordionTrigger>Can I open multiple items?</AccordionTrigger>
        <AccordionContent>Yes. Set type="multiple" to allow multiple items open at once.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-2">
        <AccordionTrigger>How does it work?</AccordionTrigger>
        <AccordionContent>Each item maintains its own state independently.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}`,
    files: [
      { path: 'components/examples/accordion-demo.tsx', type: 'registry:example', target: '' },
    ],
  },

  // ── Card examples ─────────────────────────────────────────────
  CardDefault: {
    name: 'CardDefault',
    description: 'Default card example',
    type: 'registry:example',
    component: CardDefault,
    code: `import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';

export default function Component() {
  return (
    <Card className="w-[350px]">
      <CardHeader>
        <CardTitle>Card Title</CardTitle>
        <CardDescription>Card description goes here.</CardDescription>
      </CardHeader>
      <CardContent><p className="text-sm">Card content.</p></CardContent>
      <CardFooter><Button size="s">Action</Button></CardFooter>
    </Card>
  );
}`,
    files: [{ path: 'components/examples/card-demo.tsx', type: 'registry:example', target: '' }],
  },
  CardWithImage: {
    name: 'CardWithImage',
    description: 'Card with image example',
    type: 'registry:example',
    component: CardWithImage,
    code: `import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function Component() {
  return (
    <Card className="w-[350px] overflow-hidden">
      <div className="h-48 bg-neutral-100">Image Placeholder</div>
      <CardHeader>
        <CardTitle>Card with Image</CardTitle>
        <CardDescription>Supporting text.</CardDescription>
      </CardHeader>
      <CardContent><p className="text-sm">Content text.</p></CardContent>
      <CardFooter className="gap-2">
        <Button size="s">Primary</Button>
        <Button size="s" variant="outline">Secondary</Button>
      </CardFooter>
    </Card>
  );
}`,
    files: [{ path: 'components/examples/card-demo.tsx', type: 'registry:example', target: '' }],
  },
  CardSimple: {
    name: 'CardSimple',
    description: 'Simple card example',
    type: 'registry:example',
    component: CardSimple,
    code: `import { Card, CardContent } from '@/components/ui/card';

export default function Component() {
  return (
    <Card className="w-[350px]">
      <CardContent className="pt-6">
        <p className="text-sm">Simple card with only body content.</p>
      </CardContent>
    </Card>
  );
}`,
    files: [{ path: 'components/examples/card-demo.tsx', type: 'registry:example', target: '' }],
  },
  CardGrid: {
    name: 'CardGrid',
    description: 'Card grid layout example',
    type: 'registry:example',
    component: CardGrid,
    code: `import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

export default function Component() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {['Primary', 'Secondary', 'Tertiary'].map((title) => (
        <Card key={title}>
          <CardHeader><CardTitle>{title}</CardTitle><CardDescription>Card description</CardDescription></CardHeader>
          <CardContent><p className="text-sm">Content for the card.</p></CardContent>
        </Card>
      ))}
    </div>
  );
}`,
    files: [{ path: 'components/examples/card-demo.tsx', type: 'registry:example', target: '' }],
  },

  // ── Pagination examples ───────────────────────────────────────
  PaginationDefault: {
    name: 'PaginationDefault',
    description: 'Default pagination example',
    type: 'registry:example',
    component: PaginationDefault,
    code: `import { Pagination, PaginationContent, PaginationItem, PaginationPrevious, PaginationLink, PaginationNext } from '@/components/ui/pagination';
import { Label1 } from '@/components/ui/typography';

export default function Component() {
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href='#' />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href='#'>1</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href='#' isActive>
            2
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href='#'>3</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href='#' />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}`,
    files: [
      { path: 'components/examples/pagination-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  PaginationWithEllipsis: {
    name: 'PaginationWithEllipsis',
    description: 'Pagination with ellipsis',
    type: 'registry:example',
    component: PaginationWithEllipsis,
    code: `import { Pagination, PaginationContent, PaginationItem, PaginationPrevious, PaginationLink, PaginationEllipsis, PaginationNext } from '@/components/ui/pagination';
import { Label1 } from '@/components/ui/typography';

export default function Component() {
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href='#' />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href='#'>1</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href='#'>2</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href='#' isActive>
            3
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href='#'>8</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href='#' />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}`,
    files: [
      { path: 'components/examples/pagination-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  PaginationSizes: {
    name: 'PaginationSizes',
    description: 'Pagination sizes example',
    type: 'registry:example',
    component: PaginationSizes,
    code: `import { Pagination, PaginationContent, PaginationItem, PaginationLink } from '@/components/ui/pagination';
import { Label1 } from '@/components/ui/typography';

export default function Component() {
  return (
    <div className='flex flex-col gap-4'>
      <Pagination size='sm'>
        <PaginationContent>
          <PaginationItem>
            <PaginationLink href='#'>1</PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href='#' isActive>
              2
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href='#'>3</PaginationLink>
          </PaginationItem>
        </PaginationContent>
      </Pagination>
      <Pagination size='lg'>
        <PaginationContent>
          <PaginationItem>
            <PaginationLink href='#'>1</PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href='#' isActive>
              2
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href='#'>3</PaginationLink>
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/pagination-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  PaginationJoined: {
    name: 'PaginationJoined',
    description: 'Bootstrap-style pagination with shared borders',
    type: 'registry:example',
    component: PaginationJoined,
    code: `import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import { Label1 } from '@/components/ui/typography';

export default function Component() {
  return (
    <Pagination variant='joined'>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href='#' aria-label='Previous page'>
            <Label1 className='sr-only'>Previous</Label1>
          </PaginationPrevious>
        </PaginationItem>
        {['1', '2', '3', '4', '5', '6', '7', '8'].map(page => (
          <PaginationItem key={page}>
            <PaginationLink href='#' isActive={page === '4'}>
              {page}
            </PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext href='#' aria-label='Next page'>
            <Label1 className='sr-only'>Next</Label1>
          </PaginationNext>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}`,
    files: [
      { path: 'components/examples/pagination-demo.tsx', type: 'registry:example', target: '' },
    ],
  },

  // ── Button examples ───────────────────────────────────────────
  ButtonDefault: {
    name: 'ButtonDefault',
    description: 'Default button example',
    type: 'registry:example',
    component: ButtonDefault,
    code: `import { Button } from '@/components/ui/button';

export default function Component() {
  return <Button>Primary Action</Button>;
}`,
    files: [{ path: 'components/examples/button-demo.tsx', type: 'registry:example', target: '' }],
  },
  ButtonVariants: {
    name: 'ButtonVariants',
    description: 'Button variant examples',
    type: 'registry:example',
    component: ButtonVariants,
    code: `import { Button } from '@/components/ui/button';

export default function Component() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button>Filled</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="tonal">Tonal</Button>
      <Button variant="text">Text</Button>
    </div>
  );
}`,
    files: [{ path: 'components/examples/button-demo.tsx', type: 'registry:example', target: '' }],
  },
  ButtonPill: {
    name: 'ButtonPill',
    description: 'Pill-shaped buttons in every style',
    type: 'registry:example',
    component: ButtonPill,
    code: `import { Button } from '@/components/ui/button';

export default function Component() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button pill>Filled</Button>
      <Button pill variant="outline">Outline</Button>
      <Button pill variant="tonal">Tonal</Button>
      <Button pill variant="text">Text</Button>
      <Button pill disabled>Disabled</Button>
    </div>
  );
}`,
    files: [{ path: 'components/examples/button-demo.tsx', type: 'registry:example', target: '' }],
  },
  ButtonColors: {
    name: 'ButtonColors',
    description: 'Button colour examples',
    type: 'registry:example',
    component: ButtonColors,
    code: `import { Button } from '@/components/ui/button';

export default function Component() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button>Primary</Button>
        <Button color="danger">Danger</Button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline">Primary</Button>
        <Button variant="outline" color="danger">
          Danger
        </Button>
        <Button variant="outline" color="neutral">
          Neutral
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="text">Primary</Button>
        <Button variant="text" color="danger">
          Danger
        </Button>
        <Button variant="text" color="neutral">
          Neutral
        </Button>
      </div>
    </div>
  );
}`,
    files: [{ path: 'components/examples/button-demo.tsx', type: 'registry:example', target: '' }],
  },
  ButtonSizes: {
    name: 'ButtonSizes',
    description: 'Button size examples',
    type: 'registry:example',
    component: ButtonSizes,
    code: `import { Button } from '@/components/ui/button';

export default function Component() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button size="xs">Extra small</Button>
      <Button size="s">Small</Button>
      <Button size="m">Medium</Button>
      <Button size="l">Large</Button>
      <Button size="xl">Extra large</Button>
    </div>
  );
}`,
    files: [{ path: 'components/examples/button-demo.tsx', type: 'registry:example', target: '' }],
  },
  ButtonWithIcons: {
    name: 'ButtonWithIcons',
    description: 'Buttons with icons',
    type: 'registry:example',
    component: ButtonWithIcons,
    code: `import { ArrowRight, Download, Search } from 'lucide-react';

import { Button } from '@/components/ui/button';

export default function Component() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button prefixIcon={<Search className="size-4" />}>Search</Button>
      <Button variant="outline" suffixIcon={<ArrowRight className="size-4" />}>
        Continue
      </Button>
    </div>
  );
}`,
    files: [{ path: 'components/examples/button-demo.tsx', type: 'registry:example', target: '' }],
  },
  ButtonIconButtons: {
    name: 'ButtonIconButtons',
    description: 'Icon-only and pill icon buttons',
    type: 'registry:example',
    component: ButtonIconButtons,
    code: `import { Download } from 'lucide-react';

import { Button } from '@/components/ui/button';

export default function Component() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button iconButton size="xs" aria-label="Download">
          <Download />
        </Button>
        <Button iconButton size="s" aria-label="Download">
          <Download />
        </Button>
        <Button iconButton size="m" aria-label="Download">
          <Download />
        </Button>
        <Button iconButton size="l" aria-label="Download">
          <Download />
        </Button>
        <Button iconButton size="xl" aria-label="Download">
          <Download />
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button iconButton pill aria-label="Download">
          <Download />
        </Button>
        <Button iconButton pill variant="outline" aria-label="Download">
          <Download />
        </Button>
        <Button iconButton pill variant="tonal" aria-label="Download">
          <Download />
        </Button>
        <Button iconButton pill variant="text" aria-label="Download">
          <Download />
        </Button>
      </div>
    </div>
  );
}`,
    files: [{ path: 'components/examples/button-demo.tsx', type: 'registry:example', target: '' }],
  },
  ButtonLoading: {
    name: 'ButtonLoading',
    description: 'Loading and disabled button states',
    type: 'registry:example',
    component: ButtonLoading,
    code: `import { Button } from '@/components/ui/button';

export default function Component() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button loading>Submitting</Button>
      <Button variant="outline" loading>
        Submitting
      </Button>
      <Button variant="outline" disabled>
        Disabled
      </Button>
    </div>
  );
}`,
    files: [{ path: 'components/examples/button-demo.tsx', type: 'registry:example', target: '' }],
  },

  // ── Button Group examples ─────────────────────────────────────
  ButtonGroupDefault: {
    name: 'ButtonGroupDefault',
    description: 'Default button group example',
    type: 'registry:example',
    component: ButtonGroupDefault,
    code: `import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';

export default function Component() {
  return (
    <ButtonGroup>
      <Button variant="outline">Left</Button>
      <Button variant="outline">Middle</Button>
      <Button variant="outline">Right</Button>
    </ButtonGroup>
  );
}`,
    files: [
      { path: 'components/examples/button-group-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  ButtonGroupThemes: {
    name: 'ButtonGroupThemes',
    description: 'Button group themes example',
    type: 'registry:example',
    component: ButtonGroupThemes,
    code: `import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';

export default function Component() {
  return (
    <div className="flex flex-col gap-4">
      <ButtonGroup>
        <Button>Left</Button><Button>Middle</Button><Button>Right</Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button variant="outline">Left</Button><Button variant="outline">Middle</Button><Button variant="outline">Right</Button>
      </ButtonGroup>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/button-group-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  ButtonGroupVertical: {
    name: 'ButtonGroupVertical',
    description: 'Vertical button group example',
    type: 'registry:example',
    component: ButtonGroupVertical,
    code: `import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';

export default function Component() {
  return (
    <ButtonGroup orientation="vertical">
      <Button variant="outline">Top</Button>
      <Button variant="outline">Middle</Button>
      <Button variant="outline">Bottom</Button>
    </ButtonGroup>
  );
}`,
    files: [
      { path: 'components/examples/button-group-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  ButtonGroupToolbar: {
    name: 'ButtonGroupToolbar',
    description: 'Button toolbar example',
    type: 'registry:example',
    component: ButtonGroupToolbar,
    code: `import { Button } from '@/components/ui/button';
import { ButtonGroup, ButtonToolbar } from '@/components/ui/button-group';

export default function Component() {
  return (
    <ButtonToolbar>
      <ButtonGroup>
        <Button size="s">1</Button><Button size="s">2</Button><Button size="s">3</Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button size="s" variant="outline">4</Button><Button size="s" variant="outline">5</Button>
      </ButtonGroup>
    </ButtonToolbar>
  );
}`,
    files: [
      { path: 'components/examples/button-group-demo.tsx', type: 'registry:example', target: '' },
    ],
  },

  // ── List examples ─────────────────────────────────────────────
  ListDefault: {
    name: 'ListDefault',
    description: 'Default list with link rows, a static row and a disabled row',
    type: 'registry:example',
    component: ListDefault,
    code: `import { ChevronRight } from 'lucide-react';

import { List, ListItem, ListItemEnd, ListItemRow, ListItemStart } from '@/components/ui/list';

export default function Component() {
  return (
    <List aria-label="Account" className="w-full max-w-sm">
      <ListItem>
        {/* A row that goes somewhere is a link. */}
        <ListItemRow asChild>
          <a href="#profile">
            <ListItemStart>Profile</ListItemStart>
            <ListItemEnd><ChevronRight className="size-4" aria-hidden /></ListItemEnd>
          </a>
        </ListItemRow>
      </ListItem>
      <ListItem>
        {/* No onClick, asChild or value: a static row, not a tab stop. */}
        <ListItemRow>
          <ListItemStart>Documents</ListItemStart>
          <ListItemEnd>12</ListItemEnd>
        </ListItemRow>
      </ListItem>
      <ListItem>
        <ListItemRow asChild disabled>
          <a href="#archive">
            <ListItemStart>A disabled item</ListItemStart>
          </a>
        </ListItemRow>
      </ListItem>
    </List>
  );
}`,
    files: [{ path: 'components/examples/list-demo.tsx', type: 'registry:example', target: '' }],
  },
  ListSizes: {
    name: 'ListSizes',
    description: 'Small, medium, large and extra-large lists',
    type: 'registry:example',
    component: ListSizes,
    code: `import { List, ListItem, ListItemEnd, ListItemRow, ListItemStart } from '@/components/ui/list';

export default function Component() {
  return (
    <List size="l">
      <ListItem>
        <ListItemRow>
          <ListItemStart>Large item</ListItemStart>
          <ListItemEnd>Value</ListItemEnd>
        </ListItemRow>
      </ListItem>
    </List>
  );
}`,
    files: [{ path: 'components/examples/list-demo.tsx', type: 'registry:example', target: '' }],
  },
  ListStatus: {
    name: 'ListStatus',
    description: 'Error, success and warning lists',
    type: 'registry:example',
    component: ListStatus,
    code: `import { List, ListItem, ListItemEnd, ListItemRow, ListItemStart } from '@/components/ui/list';

export default function Component() {
  return (
    <List status="error">
      <ListItem>
        <ListItemRow>
          <ListItemStart>Error item</ListItemStart>
          <ListItemEnd>Value</ListItemEnd>
        </ListItemRow>
      </ListItem>
    </List>
  );
}`,
    files: [{ path: 'components/examples/list-demo.tsx', type: 'registry:example', target: '' }],
  },
  ListSingleSelect: {
    name: 'ListSingleSelect',
    description: 'Single select with a trailing check mark',
    type: 'registry:example',
    component: ListSingleSelect,
    code: `import { List, ListItem, ListItemCheck, ListItemEnd, ListItemRow, ListItemStart } from '@/components/ui/list';

export default function Component() {
  return (
    <List type="single" defaultValue="Email" aria-label="Contact method" className="w-full max-w-sm">
      {['Email', 'SMS', 'Post'].map((option) => (
        <ListItem key={option}>
          <ListItemRow value={option}>
            <ListItemStart>{option}</ListItemStart>
            <ListItemEnd>
              <ListItemCheck />
            </ListItemEnd>
          </ListItemRow>
        </ListItem>
      ))}
    </List>
  );
}`,
    files: [{ path: 'components/examples/list-demo.tsx', type: 'registry:example', target: '' }],
  },
  ListSingleSelectSupportingText: {
    name: 'ListSingleSelectSupportingText',
    description: 'Controlled single select rows with an icon and supporting text',
    type: 'registry:example',
    component: ListSingleSelectSupportingText,
    code: `import { List, ListItem, ListItemEnd, ListItemRow, ListItemStart } from '@/components/ui/list';
import { Mail } from 'lucide-react';
import { useState } from 'react';

export default function Component() {
  const [value, setValue] = useState('Email');

  return (
    <List type="single" value={value} onValueChange={setValue} aria-label="Contact method" className="w-full max-w-sm">
      <ListItem>
        <ListItemRow value="Email">
          <ListItemStart>
            <Mail className="size-5" aria-hidden />
            Email
          </ListItemStart>
          <ListItemEnd>Inbox</ListItemEnd>
        </ListItemRow>
      </ListItem>
    </List>
  );
}`,
    files: [{ path: 'components/examples/list-demo.tsx', type: 'registry:example', target: '' }],
  },
  ListSingleSelectRadio: {
    name: 'ListSingleSelectRadio',
    description: 'Single select with radio marks',
    type: 'registry:example',
    component: ListSingleSelectRadio,
    code: `import { List, ListItem, ListItemIndicator, ListItemRow, ListItemStart } from '@/components/ui/list';

export default function Component() {
  return (
    <List type="single" defaultValue="Email" aria-label="Contact method" className="w-full max-w-sm">
      {['Email', 'SMS', 'Post'].map((option) => (
        <ListItem key={option}>
          <ListItemRow value={option}>
            <ListItemStart>
              <ListItemIndicator type="radio" />
              {option}
            </ListItemStart>
          </ListItemRow>
        </ListItem>
      ))}
    </List>
  );
}`,
    files: [{ path: 'components/examples/list-demo.tsx', type: 'registry:example', target: '' }],
  },
  ListMultiSelect: {
    name: 'ListMultiSelect',
    description: 'Multi select with checkbox marks',
    type: 'registry:example',
    component: ListMultiSelect,
    code: `import { List, ListItem, ListItemIndicator, ListItemRow, ListItemStart } from '@/components/ui/list';
import { useState } from 'react';

export default function Component() {
  const [selected, setSelected] = useState<string[]>(['PAN card']);

  return (
    <List type="multiple" value={selected} onValueChange={setSelected} aria-label="Documents" className="w-full max-w-sm">
      {['Aadhaar card', 'PAN card', 'Passport'].map((option) => (
        <ListItem key={option}>
          <ListItemRow value={option}>
            <ListItemStart>
              <ListItemIndicator />
              {option}
            </ListItemStart>
          </ListItemRow>
        </ListItem>
      ))}
    </List>
  );
}`,
    files: [{ path: 'components/examples/list-demo.tsx', type: 'registry:example', target: '' }],
  },
  ListSwitch: {
    name: 'ListSwitch',
    description: 'Rows with a switch: whole row or switch only',
    type: 'registry:example',
    component: ListSwitch,
    code: `import { List, ListItem, ListItemEnd, ListItemRow, ListItemStart } from '@/components/ui/list';
import { Toggle } from '@/components/ui/toggle';

export default function Component() {
  return (
    <List aria-label="Notifications" className="w-full max-w-sm">
      <ListItem>
        <ListItemRow asChild>
          <label htmlFor="row-toggle">
            <ListItemStart>Whole row toggles</ListItemStart>
            <ListItemEnd>
              <Toggle id="row-toggle" defaultChecked />
            </ListItemEnd>
          </label>
        </ListItemRow>
      </ListItem>
      <ListItem>
        <ListItemRow interactive={false}>
          <ListItemStart id="only-label">Only the switch toggles</ListItemStart>
          <ListItemEnd>
            <Toggle aria-labelledby="only-label" />
          </ListItemEnd>
        </ListItemRow>
      </ListItem>
    </List>
  );
}`,
    files: [{ path: 'components/examples/list-demo.tsx', type: 'registry:example', target: '' }],
  },
  ListWithBadges: {
    name: 'ListWithBadges',
    description: 'List with digit badge counts in the end slot',
    type: 'registry:example',
    component: ListWithBadges,
    code: `import { Badge } from '@/components/ui/badge';
import { List, ListItem, ListItemEnd, ListItemRow, ListItemStart } from '@/components/ui/list';

export default function Component() {
  return (
    <List aria-label="Pending items" className="w-full max-w-sm">
      <ListItem>
        <ListItemRow>
          <ListItemStart>Applications</ListItemStart>
          <ListItemEnd><Badge type="digit" label="14 pending">14</Badge></ListItemEnd>
        </ListItemRow>
      </ListItem>
      <ListItem>
        <ListItemRow>
          <ListItemStart>Payments</ListItemStart>
          <ListItemEnd><Badge type="digit" label="2 pending">2</Badge></ListItemEnd>
        </ListItemRow>
      </ListItem>
    </List>
  );
}`,
    files: [{ path: 'components/examples/list-demo.tsx', type: 'registry:example', target: '' }],
  },

  // ── Modal examples ────────────────────────────────────────────
  ModalDefault: {
    name: 'ModalDefault',
    description: 'Default modal example',
    type: 'registry:example',
    component: ModalDefault,
    code: `import { Button } from '@/components/ui/button';
import { Modal, ModalTrigger, ModalContent, ModalHeader, ModalTitle, ModalBody, ModalFooter, ModalClose } from '@/components/ui/modal';

export default function Component() {
  return (
    <Modal>
      <ModalTrigger asChild><Button>Open Modal</Button></ModalTrigger>
      <ModalContent aria-describedby={undefined}>
        <ModalHeader><ModalTitle>Modal Title</ModalTitle></ModalHeader>
        <ModalBody><p className="text-sm">Modal body content.</p></ModalBody>
        <ModalFooter>
          <ModalClose asChild><Button variant="outline">Cancel</Button></ModalClose>
          <Button>Save Changes</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}`,
    files: [{ path: 'components/examples/modal-demo.tsx', type: 'registry:example', target: '' }],
  },
  ModalSizes: {
    name: 'ModalSizes',
    description: 'Modal sizes example',
    type: 'registry:example',
    component: ModalSizes,
    code: `import { Button } from '@/components/ui/button';
import { Modal, ModalTrigger, ModalContent, ModalHeader, ModalTitle, ModalBody, ModalFooter, ModalClose } from '@/components/ui/modal';

export default function Component() {
  return (
    <div className="flex flex-wrap gap-2">
      {(['s', 'm', 'l'] as const).map((size) => (
        <Modal key={size}>
          <ModalTrigger asChild><Button variant="outline">{size.toUpperCase()}</Button></ModalTrigger>
          <ModalContent size={size} aria-describedby={undefined}>
            <ModalHeader><ModalTitle>{size.toUpperCase()} Modal</ModalTitle></ModalHeader>
            <ModalBody><p className="text-sm">This is a {size} sized modal.</p></ModalBody>
            <ModalFooter><ModalClose asChild><Button>Close</Button></ModalClose></ModalFooter>
          </ModalContent>
        </Modal>
      ))}
    </div>
  );
}`,
    files: [{ path: 'components/examples/modal-demo.tsx', type: 'registry:example', target: '' }],
  },
  ModalBackdrops: {
    name: 'ModalBackdrops',
    description: 'Modal backdrops example',
    type: 'registry:example',
    component: ModalBackdrops,
    code: `import { Button } from '@/components/ui/button';
import { Info } from 'lucide-react';
import { Modal, ModalTrigger, ModalContent, ModalHeader, ModalSubHeading, ModalTitle, ModalDescription, ModalBody, ModalFooter, ModalClose } from '@/components/ui/modal';

export default function Component() {
  return (
    <div className="flex flex-wrap gap-2">
      {(['25', '50', '75', 'blur'] as const).map((backdrop) => (
        <Modal key={backdrop}>
          <ModalTrigger asChild><Button variant="outline">{backdrop}</Button></ModalTrigger>
          <ModalContent size="s" backdrop={backdrop}>
            <ModalHeader action={<ModalSubHeading>Action</ModalSubHeading>}>
              <ModalTitle icon={<Info />}>{backdrop} Backdrop</ModalTitle>
              <ModalDescription>Write description here</ModalDescription>
            </ModalHeader>
            <ModalBody><p className="text-sm">The overlay behind the modal.</p></ModalBody>
            <ModalFooter><ModalClose asChild><Button>Close</Button></ModalClose></ModalFooter>
          </ModalContent>
        </Modal>
      ))}
    </div>
  );
}`,
    files: [{ path: 'components/examples/modal-demo.tsx', type: 'registry:example', target: '' }],
  },
  ModalWithIcon: {
    name: 'ModalWithIcon',
    description: 'Modal with a title icon and subtitle',
    type: 'registry:example',
    component: ModalWithIcon,
    code: `import { Button } from '@/components/ui/button';
import { Info } from 'lucide-react';
import { Modal, ModalTrigger, ModalContent, ModalHeader, ModalTitle, ModalDescription, ModalBody, ModalBodyTitle, ModalFooter, ModalClose } from '@/components/ui/modal';

export default function Component() {
  return (
    <Modal>
      <ModalTrigger asChild><Button variant="outline">With icon and subtitle</Button></ModalTrigger>
      <ModalContent>
        <ModalHeader>
          <ModalTitle icon={<Info />}>Application details</ModalTitle>
          <ModalDescription>Review the details before you continue.</ModalDescription>
        </ModalHeader>
        <ModalBody>
          <ModalBodyTitle>Section heading</ModalBodyTitle>
          <p>Body text sits under a section heading.</p>
        </ModalBody>
        <ModalFooter>
          <ModalClose asChild><Button variant="outline">Cancel</Button></ModalClose>
          <Button>Continue</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}`,
    files: [{ path: 'components/examples/modal-demo.tsx', type: 'registry:example', target: '' }],
  },
  ModalHeaderImage: {
    name: 'ModalHeaderImage',
    description: 'Modal with a header image',
    type: 'registry:example',
    component: ModalHeaderImage,
    code: `import { Button } from '@/components/ui/button';
import { Modal, ModalTrigger, ModalImage, ModalContent, ModalHeader, ModalTitle, ModalDescription, ModalBody, ModalFooter, ModalClose } from '@/components/ui/modal';

export default function Component() {
  return (
    <Modal>
      <ModalTrigger asChild><Button variant="outline">Header image</Button></ModalTrigger>
      <ModalContent>
        <ModalImage src="/hero.jpg" alt="" />
        <ModalHeader>
          <ModalTitle>Welcome aboard</ModalTitle>
          <ModalDescription>A hero image sits above the header.</ModalDescription>
        </ModalHeader>
        <ModalBody><p>Introduce a feature or announce a service.</p></ModalBody>
        <ModalFooter><ModalClose asChild><Button>Got it</Button></ModalClose></ModalFooter>
      </ModalContent>
    </Modal>
  );
}`,
    files: [{ path: 'components/examples/modal-demo.tsx', type: 'registry:example', target: '' }],
  },
  ModalCentered: {
    name: 'ModalCentered',
    description: 'Modal with centred content',
    type: 'registry:example',
    component: ModalCentered,
    code: `import { Button } from '@/components/ui/button';
import { CircleCheck } from 'lucide-react';
import { Modal, ModalTrigger, ModalContent, ModalHeader, ModalTitle, ModalDescription, ModalBody, ModalFooter, ModalClose } from '@/components/ui/modal';

export default function Component() {
  return (
    <Modal>
      <ModalTrigger asChild><Button variant="outline">Centered content</Button></ModalTrigger>
      <ModalContent size="s" centered>
        <ModalHeader>
          <ModalTitle icon={<CircleCheck />}>Payment received</ModalTitle>
          <ModalDescription>Your receipt has been emailed to you.</ModalDescription>
        </ModalHeader>
        <ModalBody><p>Reference number 2026-0001234.</p></ModalBody>
        <ModalFooter><ModalClose asChild><Button>Done</Button></ModalClose></ModalFooter>
      </ModalContent>
    </Modal>
  );
}`,
    files: [{ path: 'components/examples/modal-demo.tsx', type: 'registry:example', target: '' }],
  },
  ModalDanger: {
    name: 'ModalDanger',
    description: 'Danger modal with an error border',
    type: 'registry:example',
    component: ModalDanger,
    code: `import { Button } from '@/components/ui/button';
import { TriangleAlert } from 'lucide-react';
import { Modal, ModalTrigger, ModalContent, ModalHeader, ModalTitle, ModalDescription, ModalBody, ModalFooter, ModalClose } from '@/components/ui/modal';

export default function Component() {
  return (
    <Modal>
      <ModalTrigger asChild><Button variant="outline">Danger modal</Button></ModalTrigger>
      <ModalContent size="s" status="error">
        <ModalHeader>
          <ModalTitle icon={<TriangleAlert />}>Delete application?</ModalTitle>
          <ModalDescription>This action cannot be undone.</ModalDescription>
        </ModalHeader>
        <ModalBody><p>The draft and all uploaded documents will be removed.</p></ModalBody>
        <ModalFooter>
          <ModalClose asChild><Button variant="outline">Cancel</Button></ModalClose>
          <Button color="danger">Delete</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}`,
    files: [{ path: 'components/examples/modal-demo.tsx', type: 'registry:example', target: '' }],
  },
  ModalScrollable: {
    name: 'ModalScrollable',
    description: 'Scrollable modal example',
    type: 'registry:example',
    component: ModalScrollable,
    code: `import { Button } from '@/components/ui/button';
import { Modal, ModalTrigger, ModalContent, ModalHeader, ModalTitle, ModalBody, ModalFooter, ModalClose } from '@/components/ui/modal';

export default function Component() {
  return (
    <Modal>
      <ModalTrigger asChild><Button variant="outline">Scrollable Modal</Button></ModalTrigger>
      <ModalContent aria-describedby={undefined}>
        <ModalHeader><ModalTitle>Scrollable Content</ModalTitle></ModalHeader>
        <ModalBody>
          <div className="space-y-4">
            {Array.from({ length: 10 }, (_, i) => (
              <p key={i} className="text-sm">Paragraph {i + 1}. The body scrolls; the header and footer stay in view.</p>
            ))}
          </div>
        </ModalBody>
        <ModalFooter><ModalClose asChild><Button>Close</Button></ModalClose></ModalFooter>
      </ModalContent>
    </Modal>
  );
}`,
    files: [{ path: 'components/examples/modal-demo.tsx', type: 'registry:example', target: '' }],
  },

  // ── Dropdown examples ─────────────────────────────────────────
  DropdownDefault: {
    name: 'DropdownDefault',
    description: 'Button trigger action menu',
    type: 'registry:example',
    component: DropdownDefault,
    code: `import { Dropdown, DropdownTrigger, DropdownContent, DropdownItem, DropdownLabel, DropdownSeparator } from '@/components/ui/dropdown';

export default function Component() {
  return (
    <Dropdown>
      <DropdownTrigger>My account</DropdownTrigger>
      <DropdownContent>
        <DropdownLabel>My Account</DropdownLabel>
        <DropdownSeparator />
        <DropdownItem>Profile</DropdownItem>
        <DropdownItem>Settings</DropdownItem>
        <DropdownItem>Log out</DropdownItem>
      </DropdownContent>
    </Dropdown>
  );
}`,
    files: [
      { path: 'components/examples/dropdown-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  DropdownButtonIcon: {
    name: 'DropdownButtonIcon',
    description: 'Button trigger with a leading icon and tonal style',
    type: 'registry:example',
    component: DropdownButtonIcon,
    code: `import { Settings } from 'lucide-react';
import { Dropdown, DropdownTrigger, DropdownContent, DropdownItem } from '@/components/ui/dropdown';

export default function Component() {
  return (
    <Dropdown size="m">
      <DropdownTrigger icon={<Settings aria-hidden />} variant="tonal">Settings</DropdownTrigger>
      <DropdownContent>
        <DropdownItem>Preferences</DropdownItem>
        <DropdownItem>Notifications</DropdownItem>
      </DropdownContent>
    </Dropdown>
  );
}`,
    files: [
      { path: 'components/examples/dropdown-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  DropdownWithShortcuts: {
    name: 'DropdownWithShortcuts',
    description: 'Dropdown with keyboard shortcuts',
    type: 'registry:example',
    component: DropdownWithShortcuts,
    code: `import { Dropdown, DropdownTrigger, DropdownContent, DropdownItem, DropdownShortcut } from '@/components/ui/dropdown';

export default function Component() {
  return (
    <Dropdown>
      <DropdownTrigger>Actions</DropdownTrigger>
      <DropdownContent className="w-56">
        <DropdownItem>New Tab <DropdownShortcut>⌘T</DropdownShortcut></DropdownItem>
        <DropdownItem>Copy <DropdownShortcut>⌘C</DropdownShortcut></DropdownItem>
      </DropdownContent>
    </Dropdown>
  );
}`,
    files: [
      { path: 'components/examples/dropdown-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  DropdownDisabledItems: {
    name: 'DropdownDisabledItems',
    description: 'Dropdown with disabled items',
    type: 'registry:example',
    component: DropdownDisabledItems,
    code: `import { Dropdown, DropdownTrigger, DropdownContent, DropdownItem, DropdownSeparator } from '@/components/ui/dropdown';

export default function Component() {
  return (
    <Dropdown>
      <DropdownTrigger>Options</DropdownTrigger>
      <DropdownContent>
        <DropdownItem>Edit</DropdownItem>
        <DropdownSeparator />
        <DropdownItem disabled>Archive</DropdownItem>
      </DropdownContent>
    </Dropdown>
  );
}`,
    files: [
      { path: 'components/examples/dropdown-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  DropdownCheckItems: {
    name: 'DropdownCheckItems',
    description: 'Dropdown with checkbox and radio items',
    type: 'registry:example',
    component: DropdownCheckItems,
    files: [
      { path: 'components/examples/dropdown-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  DropdownOverflow: {
    name: 'DropdownOverflow',
    description: 'Overflow dropdown with an icon-only trigger',
    type: 'registry:example',
    component: DropdownOverflow,
    code: `import { Dropdown, DropdownTrigger, DropdownContent, DropdownItem } from '@/components/ui/dropdown';

export default function Component() {
  return (
    <Dropdown trigger="overflow">
      <DropdownTrigger aria-label="Row actions" />
      <DropdownContent>
        <DropdownItem>View details</DropdownItem>
        <DropdownItem>Delete</DropdownItem>
      </DropdownContent>
    </Dropdown>
  );
}`,
    files: [
      { path: 'components/examples/dropdown-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  DropdownSelectSingle: {
    name: 'DropdownSelectSingle',
    description: 'Single select dropdown with a visible label and help text',
    type: 'registry:example',
    component: DropdownSelectSingle,
    code: `import { Dropdown } from '@/components/ui/dropdown';
import { Label } from '@/components/ui/label';

export default function Component() {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="state">State</Label>
      <Dropdown
        trigger="select"
        id="state"
        name="state"
        placeholder="Select a state"
        options={[
          { value: 'delhi', label: 'Delhi' },
          { value: 'kerala', label: 'Kerala' },
        ]}
        helpText="Choose where you live."
      />
    </div>
  );
}`,
    files: [
      { path: 'components/examples/dropdown-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  DropdownSelectMultiple: {
    name: 'DropdownSelectMultiple',
    description: 'Multi select dropdown with chips',
    type: 'registry:example',
    component: DropdownSelectMultiple,
    code: `import { Dropdown } from '@/components/ui/dropdown';

export default function Component() {
  return (
    <Dropdown
      trigger="select"
      type="multiple"
      aria-label="States"
      options={[
        { value: 'delhi', label: 'Delhi' },
        { value: 'kerala', label: 'Kerala' },
      ]}
      defaultValue={['delhi']}
    />
  );
}`,
    files: [
      { path: 'components/examples/dropdown-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  DropdownSelectSizes: {
    name: 'DropdownSelectSizes',
    description: 'Select dropdown sizes s, m and l',
    type: 'registry:example',
    component: DropdownSelectSizes,
    files: [
      { path: 'components/examples/dropdown-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  DropdownSelectStates: {
    name: 'DropdownSelectStates',
    description: 'Select dropdown default, error, success, warning and disabled states',
    type: 'registry:example',
    component: DropdownSelectStates,
    code: `import { Dropdown } from '@/components/ui/dropdown';

export default function Component() {
  return (
    <Dropdown
      trigger="select"
      aria-label="State"
      status="error"
      options={[{ value: 'delhi', label: 'Delhi' }]}
      helpText="Please select a state."
    />
  );
}`,
    files: [
      { path: 'components/examples/dropdown-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  DropdownSelectControlled: {
    name: 'DropdownSelectControlled',
    description: 'Controlled select dropdown',
    type: 'registry:example',
    component: DropdownSelectControlled,
    files: [
      { path: 'components/examples/dropdown-demo.tsx', type: 'registry:example', target: '' },
    ],
  },

  // ── Tabs examples ─────────────────────────────────────────────
  TabsDefault: {
    name: 'TabsDefault',
    description: 'Underline tabs, the default style',
    type: 'registry:example',
    component: TabsDefault,
    code: `import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

export default function Component() {
  return (
    <Tabs defaultValue="overview" className="w-full max-w-md">
      <TabsList aria-label='Account'>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="details">Details</TabsTrigger>
        <TabsTrigger value="settings">Settings</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">Overview content.</TabsContent>
      <TabsContent value="details">Details content.</TabsContent>
      <TabsContent value="settings">Settings content.</TabsContent>
    </Tabs>
  );
}`,
    files: [{ path: 'components/examples/tabs-demo.tsx', type: 'registry:example', target: '' }],
  },
  TabsPill: {
    name: 'TabsPill',
    description: 'Pill tabs, the active tab has a soft primary fill',
    type: 'registry:example',
    component: TabsPill,
    code: `import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

export default function Component() {
  return (
    <Tabs variant="pill" defaultValue="overview" className="w-full max-w-md">
      <TabsList aria-label='Dashboard'>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="details">Details</TabsTrigger>
        <TabsTrigger value="settings">Settings</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">Overview content.</TabsContent>
      <TabsContent value="details">Details content.</TabsContent>
      <TabsContent value="settings">Settings content.</TabsContent>
    </Tabs>
  );
}`,
    files: [{ path: 'components/examples/tabs-demo.tsx', type: 'registry:example', target: '' }],
  },
  TabsSizes: {
    name: 'TabsSizes',
    description: 'Tabs in sizes s, m and l',
    type: 'registry:example',
    component: TabsSizes,
    code: `import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

export default function Component() {
  return (
    <Tabs size="s" defaultValue="overview" className="w-full max-w-md">
      <TabsList aria-label={\`Settings, size \${size}\`}>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="details">Details</TabsTrigger>
        <TabsTrigger value="settings">Settings</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">Overview content.</TabsContent>
      <TabsContent value="details">Details content.</TabsContent>
      <TabsContent value="settings">Settings content.</TabsContent>
    </Tabs>
  );
}`,
    files: [{ path: 'components/examples/tabs-demo.tsx', type: 'registry:example', target: '' }],
  },
  TabsVertical: {
    name: 'TabsVertical',
    description: 'Vertical underline tabs',
    type: 'registry:example',
    component: TabsVertical,
    code: `import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

export default function Component() {
  return (
    <Tabs orientation="vertical" defaultValue="overview" className="w-full max-w-md">
      <TabsList aria-label='Project'>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="details">Details</TabsTrigger>
        <TabsTrigger value="settings">Settings</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">Overview content.</TabsContent>
      <TabsContent value="details">Details content.</TabsContent>
      <TabsContent value="settings">Settings content.</TabsContent>
    </Tabs>
  );
}`,
    files: [{ path: 'components/examples/tabs-demo.tsx', type: 'registry:example', target: '' }],
  },
  TabsVerticalPill: {
    name: 'TabsVerticalPill',
    description: 'Vertical pill tabs',
    type: 'registry:example',
    component: TabsVerticalPill,
    code: `import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

export default function Component() {
  return (
    <Tabs variant="pill" orientation="vertical" defaultValue="overview" className="w-full max-w-md">
      <TabsList aria-label='Project'>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="details">Details</TabsTrigger>
        <TabsTrigger value="settings">Settings</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">Overview content.</TabsContent>
      <TabsContent value="details">Details content.</TabsContent>
      <TabsContent value="settings">Settings content.</TabsContent>
    </Tabs>
  );
}`,
    files: [{ path: 'components/examples/tabs-demo.tsx', type: 'registry:example', target: '' }],
  },
  TabsMoreMenu: {
    name: 'TabsMoreMenu',
    description: 'Overflow tab that opens a menu of further tabs',
    type: 'registry:example',
    component: TabsMoreMenu,
    code: `import {
  Tabs,
  TabsContent,
  TabsList,
  TabsMore,
  TabsMoreItem,
  TabsTrigger,
} from '@/components/ui/tabs';

export default function Component() {
  return (
    <Tabs defaultValue="overview" className="w-full max-w-md">
      <TabsList aria-label='Workspace'>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsMore>
          <TabsMoreItem value="analytics">Analytics</TabsMoreItem>
          <TabsMoreItem value="reports">Reports</TabsMoreItem>
        </TabsMore>
      </TabsList>
      <TabsContent value="overview">Overview content.</TabsContent>
      <TabsContent value="analytics">Analytics content.</TabsContent>
      <TabsContent value="reports">Reports content.</TabsContent>
    </Tabs>
  );
}`,
    files: [{ path: 'components/examples/tabs-demo.tsx', type: 'registry:example', target: '' }],
  },
  TabsDisabled: {
    name: 'TabsDisabled',
    description: 'Tabs with a disabled tab',
    type: 'registry:example',
    component: TabsDisabled,
    code: `import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

export default function Component() {
  return (
    <Tabs defaultValue="active" className="w-full max-w-md">
      <TabsList aria-label='Example'>
        <TabsTrigger value="active">Active</TabsTrigger>
        <TabsTrigger value="disabled" disabled>Disabled</TabsTrigger>
        <TabsTrigger value="another">Another</TabsTrigger>
      </TabsList>
      <TabsContent value="active">Active tab content.</TabsContent>
      <TabsContent value="another">Another tab content.</TabsContent>
    </Tabs>
  );
}`,
    files: [{ path: 'components/examples/tabs-demo.tsx', type: 'registry:example', target: '' }],
  },

  // ── Tooltip examples ──────────────────────────────────────────
  TooltipDefault: {
    name: 'TooltipDefault',
    description: 'Default tooltip example',
    type: 'registry:example',
    component: TooltipDefault,
    code: `import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export default function Component() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild><Button variant="outline">Hover me</Button></TooltipTrigger>
        <TooltipContent><p>This is a tooltip</p></TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}`,
    files: [{ path: 'components/examples/tooltip-demo.tsx', type: 'registry:example', target: '' }],
  },
  TooltipPlacements: {
    name: 'TooltipPlacements',
    description: 'Tooltip placements example',
    type: 'registry:example',
    component: TooltipPlacements,
    code: `import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const placements = [
  'top-left',
  'top-center',
  'top-right',
  'left-center',
  'right-center',
  'bottom-left',
  'bottom-center',
  'bottom-right',
] as const;

export default function Component() {
  return (
    <TooltipProvider>
      <div className="flex flex-wrap gap-4 py-10 px-24">
        {placements.map((placement) => (
          <Tooltip key={placement}>
            <TooltipTrigger asChild><Button variant="outline" size="s">{placement}</Button></TooltipTrigger>
            <TooltipContent placement={placement}><p>Tooltip on {placement}</p></TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}`,
    files: [{ path: 'components/examples/tooltip-demo.tsx', type: 'registry:example', target: '' }],
  },
  TooltipSizes: {
    name: 'TooltipSizes',
    description: 'Tooltip sizes example',
    type: 'registry:example',
    component: TooltipSizes,
    code: `import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export default function Component() {
  return (
    <TooltipProvider>
      <div className="flex flex-wrap gap-4">
        {(['s', 'xs'] as const).map((size) => (
          <Tooltip key={size}>
            <TooltipTrigger asChild><Button variant="outline" size="s">Size {size}</Button></TooltipTrigger>
            <TooltipContent size={size}><p>This is a {size} tooltip</p></TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}`,
    files: [{ path: 'components/examples/tooltip-demo.tsx', type: 'registry:example', target: '' }],
  },
  TooltipWithIcon: {
    name: 'TooltipWithIcon',
    description: 'Tooltip with a leading icon',
    type: 'registry:example',
    component: TooltipWithIcon,
    code: `import { Info } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export default function Component() {
  return (
    <TooltipProvider>
      <div className="flex flex-wrap gap-4">
        {(['s', 'xs'] as const).map((size) => (
          <Tooltip key={size}>
            <TooltipTrigger asChild><Button variant="outline" size="s">Icon, size {size}</Button></TooltipTrigger>
            <TooltipContent size={size}>
              <Info aria-hidden="true" />
              <span>Your draft is saved every 30 seconds</span>
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}`,
    files: [{ path: 'components/examples/tooltip-demo.tsx', type: 'registry:example', target: '' }],
  },

  // ── Popover examples ──────────────────────────────────────────
  PopoverDefault: {
    name: 'PopoverDefault',
    description: 'Default popover example',
    type: 'registry:example',
    component: PopoverDefault,
    code: `import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

export default function Component() {
  return (
    <Popover>
      <PopoverTrigger asChild><Button variant="outline">Open Popover</Button></PopoverTrigger>
      <PopoverContent>
        <h4 className="font-medium">Popover Title</h4>
        <p className="text-sm text-neutral-500">Popover content here.</p>
      </PopoverContent>
    </Popover>
  );
}`,
    files: [{ path: 'components/examples/popover-demo.tsx', type: 'registry:example', target: '' }],
  },
  PopoverPlacements: {
    name: 'PopoverPlacements',
    description: 'Popover placements example',
    type: 'registry:example',
    component: PopoverPlacements,
    code: `import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

export default function Component() {
  return (
    <div className="flex gap-4">
      {(['top', 'bottom', 'left', 'right'] as const).map((side) => (
        <Popover key={side}>
          <PopoverTrigger asChild><Button variant="outline" size="s">{side}</Button></PopoverTrigger>
          <PopoverContent side={side} className="w-60"><p className="text-sm">Popover on {side}</p></PopoverContent>
        </Popover>
      ))}
    </div>
  );
}`,
    files: [{ path: 'components/examples/popover-demo.tsx', type: 'registry:example', target: '' }],
  },

  // ── Collapse examples ─────────────────────────────────────────
  CollapseDefault: {
    name: 'CollapseDefault',
    description: 'Default collapse example',
    type: 'registry:example',
    component: CollapseDefault,
    code: `import { Button } from '@/components/ui/button';
import { Collapse, CollapseTrigger, CollapseContent } from '@/components/ui/collapse';

export default function Component() {
  return (
    <Collapse className="flex flex-col gap-2">
      <CollapseTrigger asChild><Button variant="outline">Toggle Content</Button></CollapseTrigger>
      <CollapseContent>
        <div className="rounded-md border p-4"><p className="text-sm">Collapsible content.</p></div>
      </CollapseContent>
    </Collapse>
  );
}`,
    files: [
      { path: 'components/examples/collapse-demo.tsx', type: 'registry:example', target: '' },
    ],
  },

  // ── Drawer examples ───────────────────────────────────────────
  DrawerDefault: {
    name: 'DrawerDefault',
    description: 'Default drawer example',
    type: 'registry:example',
    component: DrawerDefault,
    code: `import { Button } from '@/components/ui/button';
import { Drawer, DrawerTrigger, DrawerContent, DrawerHeader, DrawerTitle, DrawerBody } from '@/components/ui/drawer';

export default function Component() {
  return (
    <Drawer>
      <DrawerTrigger asChild><Button variant="outline">Open Drawer</Button></DrawerTrigger>
      <DrawerContent aria-describedby={undefined}>
        <DrawerHeader><DrawerTitle>Drawer</DrawerTitle></DrawerHeader>
        <DrawerBody><p>Drawer content here.</p></DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}`,
    files: [{ path: 'components/examples/drawer-demo.tsx', type: 'registry:example', target: '' }],
  },
  DrawerSides: {
    name: 'DrawerSides',
    description: 'Drawer sides example',
    type: 'registry:example',
    component: DrawerSides,
    code: `import { Button } from '@/components/ui/button';
import { Drawer, DrawerTrigger, DrawerContent, DrawerHeader, DrawerTitle, DrawerBody } from '@/components/ui/drawer';

export default function Component() {
  return (
    <div className="flex gap-2">
      {(['left', 'right', 'top', 'bottom'] as const).map((side) => (
        <Drawer key={side}>
          <DrawerTrigger asChild><Button variant="outline" size="s">{side}</Button></DrawerTrigger>
          <DrawerContent side={side} aria-describedby={undefined}>
            <DrawerHeader><DrawerTitle>Drawer {side}</DrawerTitle></DrawerHeader>
            <DrawerBody><p>Slides from {side}.</p></DrawerBody>
          </DrawerContent>
        </Drawer>
      ))}
    </div>
  );
}`,
    files: [{ path: 'components/examples/drawer-demo.tsx', type: 'registry:example', target: '' }],
  },
  DrawerStructured: {
    name: 'DrawerStructured',
    description: 'Drawer with icon title, description and footer',
    type: 'registry:example',
    component: DrawerStructured,
    code: `import { Info } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Drawer, DrawerTrigger, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, DrawerBody, DrawerFooter, DrawerClose } from '@/components/ui/drawer';

export default function Component() {
  return (
    <Drawer>
      <DrawerTrigger asChild><Button variant="outline">Open structured drawer</Button></DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle icon={<Info />}>Application details</DrawerTitle>
          <DrawerDescription>Review the information before you continue.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody><p>Drawer content here.</p></DrawerBody>
        <DrawerFooter>
          <DrawerClose asChild><Button variant="outline">Cancel</Button></DrawerClose>
          <DrawerClose asChild><Button>Save</Button></DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}`,
    files: [{ path: 'components/examples/drawer-demo.tsx', type: 'registry:example', target: '' }],
  },
  DrawerNonModal: {
    name: 'DrawerNonModal',
    description: 'Non-modal drawer that keeps the page usable',
    type: 'registry:example',
    component: DrawerNonModal,
    code: `import { Button } from '@/components/ui/button';
import { Drawer, DrawerTrigger, DrawerContent, DrawerHeader, DrawerTitle, DrawerBody } from '@/components/ui/drawer';

export default function Component() {
  return (
    <Drawer modal={false}>
      <DrawerTrigger asChild><Button variant="outline">Open non-modal drawer</Button></DrawerTrigger>
      <DrawerContent aria-describedby={undefined}>
        <DrawerHeader><DrawerTitle>Filters</DrawerTitle></DrawerHeader>
        <DrawerBody><p>The page stays scrollable and usable.</p></DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}`,
    files: [{ path: 'components/examples/drawer-demo.tsx', type: 'registry:example', target: '' }],
  },

  // ── Search examples ───────────────────────────────────────────
  SearchDefault: {
    name: 'SearchDefault',
    description: 'Default search example',
    type: 'registry:example',
    component: SearchDefault,
    code: `import { useState } from 'react';
import { Search } from '@/components/ui/search';

export default function Component() {
  const [value, setValue] = useState('');
  return (
    <div className="w-full max-w-sm">
      <Search label="Search" placeholder="Search for..." value={value} onChange={(e) => setValue(e.target.value)} onClear={() => setValue('')} />
    </div>
  );
}`,
    files: [{ path: 'components/examples/search-demo.tsx', type: 'registry:example', target: '' }],
  },
  SearchSizes: {
    name: 'SearchSizes',
    description: 'Search sizes s, m and l with a voice action and a search button',
    type: 'registry:example',
    component: SearchSizes,
    code: `import { Mic } from 'lucide-react';
import { Search, SearchActionButton, SearchButton, type ISearchOption } from '@/components/ui/search';

const SERVICES: ISearchOption[] = [
  { value: 'passport', label: 'Passport renewal' },
  { value: 'pan', label: 'PAN card application' },
  { value: 'aadhaar', label: 'Aadhaar address update' },
];

export default function Component() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      {(['s', 'm', 'l'] as const).map((size) => (
        <Search
          key={size}
          size={size}
          label={\`Search (\${size})\`}
          placeholder="Search for..."
          options={SERVICES}
          actions={
            <SearchActionButton aria-label="Voice search">
              <Mic aria-hidden />
            </SearchActionButton>
          }
          trailing={<SearchButton aria-label="Search" />}
        />
      ))}
    </div>
  );
}`,
    files: [{ path: 'components/examples/search-demo.tsx', type: 'registry:example', target: '' }],
  },
  SearchLoading: {
    name: 'SearchLoading',
    description: 'Search with a loading spinner',
    type: 'registry:example',
    component: SearchLoading,
    code: `import { Search } from '@/components/ui/search';

export default function Component() {
  return (
    <div className="w-full max-w-sm">
      <Search label="Search" placeholder="Search for..." defaultValue="Passport" loading />
    </div>
  );
}`,
    files: [{ path: 'components/examples/search-demo.tsx', type: 'registry:example', target: '' }],
  },
  SearchFilterModes: {
    name: 'SearchFilterModes',
    description: 'Search results with contains, starts-with and starts-with-term filters',
    type: 'registry:example',
    component: SearchFilterModes,
    code: `import { Search, type ISearchOption } from '@/components/ui/search';

const SERVICES: ISearchOption[] = [
  { value: 'passport', label: 'Passport renewal' },
  { value: 'pan', label: 'PAN card application' },
  { value: 'aadhaar', label: 'Aadhaar address update' },
  { value: 'ration', label: 'Ration card application' },
];

export default function Component() {
  return (
    <div className="grid w-full max-w-sm gap-6">
      <Search label="Search mode: contains" placeholder="Search services..." filter="contains" options={SERVICES} />
      <Search label="Search mode: starts with" placeholder="Search services..." filter="starts-with" options={SERVICES} />
      <Search label="Search mode: starts with term" placeholder="Search services..." filter="starts-with-term" options={SERVICES} />
    </div>
  );
}`,
    files: [{ path: 'components/examples/search-demo.tsx', type: 'registry:example', target: '' }],
  },
  SearchResults: {
    name: 'SearchResults',
    description: 'Search with a results list and a controlled value',
    type: 'registry:example',
    component: SearchResults,
    code: `import { useState } from 'react';
import { Search, type ISearchOption } from '@/components/ui/search';

const SERVICES: ISearchOption[] = [
  { value: 'passport', label: 'Passport renewal' },
  { value: 'pan', label: 'PAN card application' },
  { value: 'aadhaar', label: 'Aadhaar address update' },
];

export default function Component() {
  const [value, setValue] = useState('');
  return (
    <div className="w-full max-w-sm">
      <Search
        label="Search services"
        placeholder="Search services..."
        value={value}
        options={SERVICES}
        onChange={(e) => setValue(e.target.value)}
        onClear={() => setValue('')}
        onSelect={(option) => setValue(option.label)}
      />
    </div>
  );
}`,
    files: [{ path: 'components/examples/search-demo.tsx', type: 'registry:example', target: '' }],
  },

  // ── Stepper examples ──────────────────────────────────────────
  StepperDefault: {
    name: 'StepperDefault',
    description: 'Default stepper example',
    type: 'registry:example',
    component: StepperDefault,
    code: `import { Stepper, Step } from '@/components/ui/stepper';

export default function Component() {
  return (
    <Stepper activeStep={1}>
      <Step step={0} title="Account" description="Create your account" />
      <Step step={1} title="Profile" description="Set up your profile" />
      <Step step={2} title="Complete" description="Review and finish" />
    </Stepper>
  );
}`,
    files: [{ path: 'components/examples/stepper-demo.tsx', type: 'registry:example', target: '' }],
  },
  StepperVertical: {
    name: 'StepperVertical',
    description: 'Vertical stepper example',
    type: 'registry:example',
    component: StepperVertical,
    code: `import { Stepper, Step } from '@/components/ui/stepper';

export default function Component() {
  return (
    <Stepper activeStep={2} orientation="vertical">
      <Step step={0} title="Order Placed" />
      <Step step={1} title="Processing" />
      <Step step={2} title="Shipped" />
      <Step step={3} title="Delivered" />
    </Stepper>
  );
}`,
    files: [{ path: 'components/examples/stepper-demo.tsx', type: 'registry:example', target: '' }],
  },
  StepperWarning: {
    name: 'StepperWarning',
    description: 'Stepper with warning state',
    type: 'registry:example',
    component: StepperWarning,
    files: [{ path: 'components/examples/stepper-demo.tsx', type: 'registry:example', target: '' }],
  },

  // ── Divider examples ────────────────────────────────────────
  DividerDefault: {
    name: 'DividerDefault',
    description: 'Default divider example with horizontal and vertical lines',
    type: 'registry:example',
    component: DividerDefault,
    code: `import { Divider } from '@/components/ui/divider';
import { Body2, Headline5, Label2 } from '@/components/ui/typography';

export default function Component() {
  return (
    <div className="w-full max-w-sm">
      <Headline5>IndiaCN</Headline5>
      <Body2 className="text-neutral-500">An open source design system.</Body2>
      <Divider className="my-4" />
      <div className="flex h-5 items-center gap-4 text-sm">
        <Label2>Docs</Label2>
        <Divider orientation="vertical" />
        <Label2>Source</Label2>
        <Divider orientation="vertical" />
        <Label2>License</Label2>
      </div>
    </div>
  );
}`,
    files: [{ path: 'components/examples/divider-demo.tsx', type: 'registry:example', target: '' }],
  },
  DividerVertical: {
    name: 'DividerVertical',
    description: 'Vertical divider example',
    type: 'registry:example',
    component: DividerVertical,
    code: `import { Divider } from '@/components/ui/divider';
import { Body2 } from '@/components/ui/typography';

export default function Component() {
  return (
    <div className="flex h-10 items-center gap-4">
      <Body2>Left</Body2>
      <Divider orientation="vertical" />
      <Body2>Middle</Body2>
      <Divider orientation="vertical" />
      <Body2>Right</Body2>
    </div>
  );
}`,
    files: [{ path: 'components/examples/divider-demo.tsx', type: 'registry:example', target: '' }],
  },
  DividerInList: {
    name: 'DividerInList',
    description: 'Divider used between list items',
    type: 'registry:example',
    component: DividerInList,
    code: `import { Divider } from '@/components/ui/divider';
import { Body2 } from '@/components/ui/typography';

export default function Component() {
  return (
    <div className="bg-neutral-0 w-full max-w-sm rounded-lg border border-neutral-200">
      <div className="p-3"><Body2>Account settings</Body2></div>
      <Divider />
      <div className="p-3"><Body2>Notifications</Body2></div>
      <Divider />
      <div className="p-3"><Body2>Privacy</Body2></div>
    </div>
  );
}`,
    files: [{ path: 'components/examples/divider-demo.tsx', type: 'registry:example', target: '' }],
  },

  // ── Skeleton examples ─────────────────────────────────────────
  SkeletonDefault: {
    name: 'SkeletonDefault',
    description: 'Default skeleton example',
    type: 'registry:example',
    component: SkeletonDefault,
    code: `import { Skeleton } from '@/components/ui/skeleton';

export default function Component() {
  return (
    <div className="flex items-center space-x-4">
      <Skeleton className="h-12 w-12 rounded-full" />
      <div className="space-y-2">
        <Skeleton className="h-4 w-[250px]" />
        <Skeleton className="h-4 w-[200px]" />
      </div>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/skeleton-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  SkeletonCard: {
    name: 'SkeletonCard',
    description: 'Card skeleton example',
    type: 'registry:example',
    component: SkeletonCard,
    code: `import { Skeleton } from '@/components/ui/skeleton';

export default function Component() {
  return (
    <div className="flex w-[300px] flex-col space-y-3">
      <Skeleton className="h-[125px] w-full rounded-xl" />
      <div className="space-y-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/skeleton-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  SkeletonList: {
    name: 'SkeletonList',
    description: 'List skeleton example',
    type: 'registry:example',
    component: SkeletonList,
    code: `import { Skeleton } from '@/components/ui/skeleton';

export default function Component() {
  return (
    <div className="w-full max-w-sm space-y-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex items-center space-x-4">
          <Skeleton className="size-10 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}`,
    files: [
      { path: 'components/examples/skeleton-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  // ── Form primitives ────────────────────────────────────────────
  label: {
    name: 'label',
    description: 'Accessible caption for a form control',
    type: 'registry:ui',
    component: Label,
    files: [{ path: 'components/ui/label.tsx', type: 'registry:ui', target: '' }],
  },
  checkbox: {
    name: 'checkbox',
    description:
      'Tri-state checkbox in three sizes, with label, description, error state and group',
    type: 'registry:ui',
    component: Checkbox,
    files: [{ path: 'components/ui/checkbox.tsx', type: 'registry:ui', target: '' }],
  },
  'radio-group': {
    name: 'radio-group',
    description:
      'Mutually exclusive option set in three sizes, with label, description, error state and group',
    type: 'registry:ui',
    component: RadioGroup,
    files: [{ path: 'components/ui/radio-group.tsx', type: 'registry:ui', target: '' }],
  },
  toggle: {
    name: 'toggle',
    description: 'On/off toggle in three sizes, with label, description and list rows',
    type: 'registry:ui',
    component: Toggle,
    files: [{ path: 'components/ui/toggle.tsx', type: 'registry:ui', target: '' }],
  },
  CheckboxDefault: {
    name: 'CheckboxDefault',
    description: 'Checkbox with an associated label',
    type: 'registry:example',
    component: CheckboxDefault,
    code: `import { Checkbox, CheckboxContent, CheckboxField, CheckboxLabel } from '@/components/ui/checkbox';

export default function Component() {
  return (
    <CheckboxField>
      <Checkbox defaultChecked />
      <CheckboxContent>
        <CheckboxLabel>Accept terms and conditions</CheckboxLabel>
      </CheckboxContent>
    </CheckboxField>
  );
}`,
    files: [
      { path: 'components/examples/checkbox-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  CheckboxSizes: {
    name: 'CheckboxSizes',
    description:
      'Large, medium and small checkboxes with label, required marker, icon and description',
    type: 'registry:example',
    component: CheckboxSizes,
    code: `import { Bell } from 'lucide-react';
import { Checkbox, CheckboxContent, CheckboxDescription, CheckboxField, CheckboxLabel } from '@/components/ui/checkbox';

export default function Component() {
  return (
    <div className='grid gap-4'>
      <CheckboxField size='l'>
        <Checkbox defaultChecked />
        <CheckboxContent>
          <CheckboxLabel required icon={<Bell />}>
            Large
          </CheckboxLabel>
          <CheckboxDescription>Description</CheckboxDescription>
        </CheckboxContent>
      </CheckboxField>
      <CheckboxField size='m'>
        <Checkbox defaultChecked />
        <CheckboxContent>
          <CheckboxLabel required icon={<Bell />}>
            Medium
          </CheckboxLabel>
          <CheckboxDescription>Description</CheckboxDescription>
        </CheckboxContent>
      </CheckboxField>
      <CheckboxField size='s'>
        <Checkbox defaultChecked />
        <CheckboxContent>
          <CheckboxLabel required icon={<Bell />}>
            Small
          </CheckboxLabel>
          <CheckboxDescription>Description</CheckboxDescription>
        </CheckboxContent>
      </CheckboxField>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/checkbox-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  CheckboxStates: {
    name: 'CheckboxStates',
    description: 'Unchecked, checked, indeterminate, error and disabled checkboxes',
    type: 'registry:example',
    component: CheckboxStates,
    code: `import { Checkbox, CheckboxContent, CheckboxDescription, CheckboxField, CheckboxLabel } from '@/components/ui/checkbox';

export default function Component() {
  return (
    <div className='grid gap-4'>
      <CheckboxField>
        <Checkbox />
        <CheckboxContent>
          <CheckboxLabel>Unchecked</CheckboxLabel>
        </CheckboxContent>
      </CheckboxField>
      <CheckboxField>
        <Checkbox defaultChecked />
        <CheckboxContent>
          <CheckboxLabel>Checked</CheckboxLabel>
        </CheckboxContent>
      </CheckboxField>
      <CheckboxField>
        <Checkbox checked='indeterminate' />
        <CheckboxContent>
          <CheckboxLabel>Indeterminate</CheckboxLabel>
        </CheckboxContent>
      </CheckboxField>
      <CheckboxField error>
        <Checkbox />
        <CheckboxContent>
          <CheckboxLabel required>Error</CheckboxLabel>
          <CheckboxDescription status='error'>You must accept to continue.</CheckboxDescription>
        </CheckboxContent>
      </CheckboxField>
      <CheckboxField disabled>
        <Checkbox />
        <CheckboxContent>
          <CheckboxLabel>Disabled</CheckboxLabel>
        </CheckboxContent>
      </CheckboxField>
      <CheckboxField disabled>
        <Checkbox defaultChecked />
        <CheckboxContent>
          <CheckboxLabel>Disabled checked</CheckboxLabel>
        </CheckboxContent>
      </CheckboxField>
      <CheckboxField disabled>
        <Checkbox checked='indeterminate' />
        <CheckboxContent>
          <CheckboxLabel>Disabled indeterminate</CheckboxLabel>
        </CheckboxContent>
      </CheckboxField>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/checkbox-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  CheckboxVariants: {
    name: 'CheckboxVariants',
    description: 'Checkbox with required marker, icon, reversed layout and no label',
    type: 'registry:example',
    component: CheckboxVariants,
    code: `import { Bell } from 'lucide-react';
import { Checkbox, CheckboxContent, CheckboxDescription, CheckboxField, CheckboxLabel } from '@/components/ui/checkbox';

export default function Component() {
  return (
    <div className='grid gap-4'>
      <CheckboxField>
        <Checkbox defaultChecked />
        <CheckboxContent>
          <CheckboxLabel required icon={<Bell />}>
            Email notifications
          </CheckboxLabel>
          <CheckboxDescription>Sent to your registered address.</CheckboxDescription>
        </CheckboxContent>
      </CheckboxField>
      <CheckboxField>
        <Checkbox />
        <CheckboxContent>
          <CheckboxLabel required>Accept terms</CheckboxLabel>
        </CheckboxContent>
      </CheckboxField>
      <CheckboxField reverse>
        <Checkbox defaultChecked />
        <CheckboxContent>
          <CheckboxLabel>Control after the text</CheckboxLabel>
        </CheckboxContent>
      </CheckboxField>
      <CheckboxField>
        <Checkbox defaultChecked />
        <CheckboxContent>
          <CheckboxLabel>Label only</CheckboxLabel>
        </CheckboxContent>
      </CheckboxField>
      <Checkbox aria-label='Control only' defaultChecked />
    </div>
  );
}`,
    files: [
      { path: 'components/examples/checkbox-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  CheckboxDescriptions: {
    name: 'CheckboxDescriptions',
    description: 'Helper, error, warning, success and info descriptions',
    type: 'registry:example',
    component: CheckboxDescriptions,
    code: `import { Checkbox, CheckboxContent, CheckboxDescription, CheckboxField, CheckboxLabel } from '@/components/ui/checkbox';

export default function Component() {
  return (
    <div className='grid gap-4'>
      <CheckboxField>
        <Checkbox defaultChecked />
        <CheckboxContent>
          <CheckboxLabel>Helper text</CheckboxLabel>
          <CheckboxDescription>Get a weekly summary by email.</CheckboxDescription>
        </CheckboxContent>
      </CheckboxField>
      <CheckboxField error>
        <Checkbox />
        <CheckboxContent>
          <CheckboxLabel required>Error text</CheckboxLabel>
          <CheckboxDescription status='error'>This option is required.</CheckboxDescription>
        </CheckboxContent>
      </CheckboxField>
      <CheckboxField>
        <Checkbox defaultChecked />
        <CheckboxContent>
          <CheckboxLabel>Warning text</CheckboxLabel>
          <CheckboxDescription status='warning'>Others can see your activity.</CheckboxDescription>
        </CheckboxContent>
      </CheckboxField>
      <CheckboxField>
        <Checkbox defaultChecked />
        <CheckboxContent>
          <CheckboxLabel>Success text</CheckboxLabel>
          <CheckboxDescription status='success'>Your preference was saved.</CheckboxDescription>
        </CheckboxContent>
      </CheckboxField>
      <CheckboxField>
        <Checkbox defaultChecked />
        <CheckboxContent>
          <CheckboxLabel>Info text</CheckboxLabel>
          <CheckboxDescription status='info'>
            Changes apply from the next login.
          </CheckboxDescription>
        </CheckboxContent>
      </CheckboxField>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/checkbox-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  CheckboxGroupExample: {
    name: 'CheckboxGroupExample',
    description: 'Controlled multi-select checkbox group',
    type: 'registry:example',
    component: CheckboxGroupExample,
    code: `import { useState } from 'react';
import { Checkbox, CheckboxContent, CheckboxField, CheckboxGroup, CheckboxLabel } from '@/components/ui/checkbox';
import { Body3 } from '@/components/ui/typography';

const DOCUMENTS = ['Aadhaar', 'PAN card', 'Driving licence'];

export default function Component() {
  const [selected, setSelected] = useState<string[]>(['Aadhaar']);

  return (
    <div className='grid gap-3'>
      <CheckboxGroup aria-label='Documents' value={selected} onValueChange={setSelected}>
        {DOCUMENTS.map(document => (
          <CheckboxField key={document}>
            <Checkbox value={document} />
            <CheckboxContent>
              <CheckboxLabel>{document}</CheckboxLabel>
            </CheckboxContent>
          </CheckboxField>
        ))}
      </CheckboxGroup>
      <Body3 className='text-neutral-500'>
        {selected.length} document{selected.length === 1 ? '' : 's'} selected
      </Body3>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/checkbox-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  CheckboxParentChild: {
    name: 'CheckboxParentChild',
    description: 'Parent checkbox with indeterminate state over child options',
    type: 'registry:example',
    component: CheckboxParentChild,
    code: `import { useCallback, useState } from 'react';
import { Checkbox, CheckboxContent, CheckboxField, CheckboxGroup, CheckboxLabel } from '@/components/ui/checkbox';

const CHANNELS = ['Email notifications', 'Push notifications'];

export default function Component() {
  const [selected, setSelected] = useState<string[]>(['Email notifications']);

  const allSelected = selected.length === CHANNELS.length;
  const parentChecked = allSelected ? true : selected.length === 0 ? false : 'indeterminate';

  const handleParentChange = useCallback(
    (checked: boolean | 'indeterminate') => setSelected(checked === true ? CHANNELS : []),
    [],
  );

  return (
    <div className='grid gap-3'>
      <CheckboxField>
        <Checkbox checked={parentChecked} onCheckedChange={handleParentChange} />
        <CheckboxContent>
          <CheckboxLabel>All notifications</CheckboxLabel>
        </CheckboxContent>
      </CheckboxField>
      <CheckboxGroup
        aria-label='Notification channels'
        className='pl-7'
        value={selected}
        onValueChange={setSelected}
      >
        {CHANNELS.map(channel => (
          <CheckboxField key={channel}>
            <Checkbox value={channel} />
            <CheckboxContent>
              <CheckboxLabel>{channel}</CheckboxLabel>
            </CheckboxContent>
          </CheckboxField>
        ))}
      </CheckboxGroup>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/checkbox-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  RadioGroupDefault: {
    name: 'RadioGroupDefault',
    description: 'Radio group for choosing a language',
    type: 'registry:example',
    component: RadioGroupDefault,
    code: `import { RadioGroup, RadioGroupContent, RadioGroupField, RadioGroupItem, RadioGroupLabel } from '@/components/ui/radio-group';

export default function Component() {
  return (
    <RadioGroup aria-label='Language' defaultValue='hindi'>
      <RadioGroupField>
        <RadioGroupItem value='hindi' />
        <RadioGroupContent>
          <RadioGroupLabel>हिन्दी</RadioGroupLabel>
        </RadioGroupContent>
      </RadioGroupField>
      <RadioGroupField>
        <RadioGroupItem value='english' />
        <RadioGroupContent>
          <RadioGroupLabel>English</RadioGroupLabel>
        </RadioGroupContent>
      </RadioGroupField>
      <RadioGroupField>
        <RadioGroupItem value='tamil' />
        <RadioGroupContent>
          <RadioGroupLabel>தமிழ்</RadioGroupLabel>
        </RadioGroupContent>
      </RadioGroupField>
    </RadioGroup>
  );
}`,
    files: [
      { path: 'components/examples/radio-group-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  RadioGroupSizes: {
    name: 'RadioGroupSizes',
    description: 'Large, medium and small radios with label, required marker, icon and description',
    type: 'registry:example',
    component: RadioGroupSizes,
    code: `import { Bell } from 'lucide-react';
import { RadioGroup, RadioGroupContent, RadioGroupDescription, RadioGroupField, RadioGroupItem, RadioGroupLabel } from '@/components/ui/radio-group';

export default function Component() {
  return (
    <div className='grid gap-4'>
      {(['l', 'm', 's'] as const).map(size => (
        <RadioGroup key={size} aria-label={\`Size \${size}\`} size={size} defaultValue='a'>
          <RadioGroupField>
            <RadioGroupItem value='a' />
            <RadioGroupContent>
              <RadioGroupLabel required icon={<Bell />}>
                {size === 'l' ? 'Large' : size === 'm' ? 'Medium' : 'Small'}
              </RadioGroupLabel>
              <RadioGroupDescription>Description</RadioGroupDescription>
            </RadioGroupContent>
          </RadioGroupField>
        </RadioGroup>
      ))}
    </div>
  );
}`,
    files: [
      { path: 'components/examples/radio-group-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  RadioGroupStates: {
    name: 'RadioGroupStates',
    description: 'Unchecked, checked, error and disabled radios',
    type: 'registry:example',
    component: RadioGroupStates,
    code: `import { RadioGroup, RadioGroupContent, RadioGroupDescription, RadioGroupField, RadioGroupItem, RadioGroupLabel } from '@/components/ui/radio-group';

export default function Component() {
  return (
    <div className='grid gap-4'>
      <RadioGroup aria-label='Unchecked'>
        <RadioGroupField>
          <RadioGroupItem value='unchecked' />
          <RadioGroupContent>
            <RadioGroupLabel>Unchecked</RadioGroupLabel>
          </RadioGroupContent>
        </RadioGroupField>
      </RadioGroup>
      <RadioGroup aria-label='Checked' defaultValue='checked'>
        <RadioGroupField>
          <RadioGroupItem value='checked' />
          <RadioGroupContent>
            <RadioGroupLabel>Checked</RadioGroupLabel>
          </RadioGroupContent>
        </RadioGroupField>
      </RadioGroup>
      <RadioGroup aria-label='Error' error>
        <RadioGroupField>
          <RadioGroupItem value='error' />
          <RadioGroupContent>
            <RadioGroupLabel required>Error</RadioGroupLabel>
            <RadioGroupDescription status='error'>
              Choose an option to continue.
            </RadioGroupDescription>
          </RadioGroupContent>
        </RadioGroupField>
      </RadioGroup>
      <RadioGroup aria-label='Disabled' disabled>
        <RadioGroupField>
          <RadioGroupItem value='disabled' />
          <RadioGroupContent>
            <RadioGroupLabel>Disabled</RadioGroupLabel>
          </RadioGroupContent>
        </RadioGroupField>
      </RadioGroup>
      <RadioGroup aria-label='Disabled checked' disabled defaultValue='disabled-checked'>
        <RadioGroupField>
          <RadioGroupItem value='disabled-checked' />
          <RadioGroupContent>
            <RadioGroupLabel>Disabled checked</RadioGroupLabel>
          </RadioGroupContent>
        </RadioGroupField>
      </RadioGroup>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/radio-group-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  RadioGroupDisabled: {
    name: 'RadioGroupDisabled',
    description: 'Radio group with one option disabled',
    type: 'registry:example',
    component: RadioGroupDisabled,
    code: `import { RadioGroup, RadioGroupContent, RadioGroupField, RadioGroupItem, RadioGroupLabel } from '@/components/ui/radio-group';

export default function Component() {
  return (
    <RadioGroup aria-label='Applicant' defaultValue='self'>
      <RadioGroupField>
        <RadioGroupItem value='self' />
        <RadioGroupContent>
          <RadioGroupLabel>Applying for myself</RadioGroupLabel>
        </RadioGroupContent>
      </RadioGroupField>
      <RadioGroupField>
        <RadioGroupItem value='other' />
        <RadioGroupContent>
          <RadioGroupLabel>Applying on behalf of someone</RadioGroupLabel>
        </RadioGroupContent>
      </RadioGroupField>
      <RadioGroupField disabled>
        <RadioGroupItem value='agent' />
        <RadioGroupContent>
          <RadioGroupLabel>Applying as an agent (unavailable)</RadioGroupLabel>
        </RadioGroupContent>
      </RadioGroupField>
    </RadioGroup>
  );
}`,
    files: [
      { path: 'components/examples/radio-group-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  RadioGroupHorizontal: {
    name: 'RadioGroupHorizontal',
    description: 'Radio group laid out horizontally',
    type: 'registry:example',
    component: RadioGroupHorizontal,
    code: `import { RadioGroup, RadioGroupContent, RadioGroupField, RadioGroupItem, RadioGroupLabel } from '@/components/ui/radio-group';

export default function Component() {
  return (
    <RadioGroup aria-label='Consent' defaultValue='yes' orientation='horizontal' className='gap-6'>
      <RadioGroupField className='w-auto'>
        <RadioGroupItem value='yes' />
        <RadioGroupContent>
          <RadioGroupLabel>Yes</RadioGroupLabel>
        </RadioGroupContent>
      </RadioGroupField>
      <RadioGroupField className='w-auto'>
        <RadioGroupItem value='no' />
        <RadioGroupContent>
          <RadioGroupLabel>No</RadioGroupLabel>
        </RadioGroupContent>
      </RadioGroupField>
    </RadioGroup>
  );
}`,
    files: [
      { path: 'components/examples/radio-group-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  RadioGroupVariants: {
    name: 'RadioGroupVariants',
    description: 'Radios with label, required marker, icon, description and control-only layouts',
    type: 'registry:example',
    component: RadioGroupVariants,
    code: `import { Bell } from 'lucide-react';
import { RadioGroup, RadioGroupContent, RadioGroupDescription, RadioGroupField, RadioGroupItem, RadioGroupLabel } from '@/components/ui/radio-group';

export default function Component() {
  return (
    <div className='grid gap-4'>
      <RadioGroup aria-label='Full' defaultValue='full'>
        <RadioGroupField>
          <RadioGroupItem value='full' />
          <RadioGroupContent>
            <RadioGroupLabel required icon={<Bell />}>
              Email notifications
            </RadioGroupLabel>
            <RadioGroupDescription>Sent to your registered address.</RadioGroupDescription>
          </RadioGroupContent>
        </RadioGroupField>
      </RadioGroup>
      <RadioGroup aria-label='Required' defaultValue='required'>
        <RadioGroupField>
          <RadioGroupItem value='required' />
          <RadioGroupContent>
            <RadioGroupLabel required>Accept terms</RadioGroupLabel>
          </RadioGroupContent>
        </RadioGroupField>
      </RadioGroup>
      <RadioGroup aria-label='Label only' defaultValue='label'>
        <RadioGroupField>
          <RadioGroupItem value='label' />
          <RadioGroupContent>
            <RadioGroupLabel>Label only</RadioGroupLabel>
          </RadioGroupContent>
        </RadioGroupField>
      </RadioGroup>
      <RadioGroup aria-label='Control only' defaultValue='control'>
        <RadioGroupItem value='control' aria-label='Control only' />
      </RadioGroup>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/radio-group-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  RadioGroupDescriptions: {
    name: 'RadioGroupDescriptions',
    description: 'Helper, error, warning, success and info descriptions',
    type: 'registry:example',
    component: RadioGroupDescriptions,
    code: `import { RadioGroup, RadioGroupContent, RadioGroupDescription, RadioGroupField, RadioGroupItem, RadioGroupLabel } from '@/components/ui/radio-group';

export default function Component() {
  return (
    <RadioGroup aria-label='Descriptions' defaultValue='helper' className='gap-4'>
      <RadioGroupField>
        <RadioGroupItem value='helper' />
        <RadioGroupContent>
          <RadioGroupLabel>Helper text</RadioGroupLabel>
          <RadioGroupDescription>Get a weekly summary by email.</RadioGroupDescription>
        </RadioGroupContent>
      </RadioGroupField>
      <RadioGroupField error>
        <RadioGroupItem value='error' />
        <RadioGroupContent>
          <RadioGroupLabel required>Error text</RadioGroupLabel>
          <RadioGroupDescription status='error'>This option is required.</RadioGroupDescription>
        </RadioGroupContent>
      </RadioGroupField>
      <RadioGroupField>
        <RadioGroupItem value='warning' />
        <RadioGroupContent>
          <RadioGroupLabel>Warning text</RadioGroupLabel>
          <RadioGroupDescription status='warning'>
            Others can see your activity.
          </RadioGroupDescription>
        </RadioGroupContent>
      </RadioGroupField>
      <RadioGroupField>
        <RadioGroupItem value='success' />
        <RadioGroupContent>
          <RadioGroupLabel>Success text</RadioGroupLabel>
          <RadioGroupDescription status='success'>Your preference was saved.</RadioGroupDescription>
        </RadioGroupContent>
      </RadioGroupField>
      <RadioGroupField>
        <RadioGroupItem value='info' />
        <RadioGroupContent>
          <RadioGroupLabel>Info text</RadioGroupLabel>
          <RadioGroupDescription status='info'>
            Changes apply from the next login.
          </RadioGroupDescription>
        </RadioGroupContent>
      </RadioGroupField>
    </RadioGroup>
  );
}`,
    files: [
      { path: 'components/examples/radio-group-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  RadioGroupControlled: {
    name: 'RadioGroupControlled',
    description: 'Controlled radio group showing the selected value',
    type: 'registry:example',
    component: RadioGroupControlled,
    code: `import { useState } from 'react';
import { RadioGroup, RadioGroupContent, RadioGroupDescription, RadioGroupField, RadioGroupItem, RadioGroupLabel } from '@/components/ui/radio-group';
import { Body3 } from '@/components/ui/typography';

const PLANS = [
  { value: 'basic', label: 'Basic', description: 'Free, up to 5 applications a month.' },
  { value: 'standard', label: 'Standard', description: 'Up to 50 applications a month.' },
  { value: 'premium', label: 'Premium', description: 'Unlimited applications.' },
];

export default function Component() {
  const [plan, setPlan] = useState('standard');

  return (
    <div className='grid gap-3'>
      <RadioGroup aria-label='Plan' value={plan} onValueChange={setPlan}>
        {PLANS.map(item => (
          <RadioGroupField key={item.value}>
            <RadioGroupItem value={item.value} />
            <RadioGroupContent>
              <RadioGroupLabel>{item.label}</RadioGroupLabel>
              <RadioGroupDescription>{item.description}</RadioGroupDescription>
            </RadioGroupContent>
          </RadioGroupField>
        ))}
      </RadioGroup>
      <Body3 className='text-neutral-500'>Selected: {plan}</Body3>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/radio-group-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  ToggleDefault: {
    name: 'ToggleDefault',
    description: 'Toggle with an associated label',
    type: 'registry:example',
    component: ToggleDefault,
    code: `import { Toggle, ToggleContent, ToggleField, ToggleLabel } from '@/components/ui/toggle';

export default function Component() {
  return (
    <ToggleField>
      <Toggle defaultChecked />
      <ToggleContent>
        <ToggleLabel>SMS notifications</ToggleLabel>
      </ToggleContent>
    </ToggleField>
  );
}`,
    files: [{ path: 'components/examples/toggle-demo.tsx', type: 'registry:example', target: '' }],
  },
  ToggleSizes: {
    name: 'ToggleSizes',
    description: 'Large, medium and small toggles',
    type: 'registry:example',
    component: ToggleSizes,
    code: `import { Toggle, ToggleContent, ToggleField, ToggleLabel } from '@/components/ui/toggle';

export default function Component() {
  return (
    <div className='grid gap-4'>
      <ToggleField size='l'>
        <Toggle defaultChecked />
        <ToggleContent>
          <ToggleLabel>Large</ToggleLabel>
        </ToggleContent>
      </ToggleField>
      <ToggleField size='m'>
        <Toggle defaultChecked />
        <ToggleContent>
          <ToggleLabel>Medium</ToggleLabel>
        </ToggleContent>
      </ToggleField>
      <ToggleField size='s'>
        <Toggle defaultChecked />
        <ToggleContent>
          <ToggleLabel>Small</ToggleLabel>
        </ToggleContent>
      </ToggleField>
    </div>
  );
}`,
    files: [{ path: 'components/examples/toggle-demo.tsx', type: 'registry:example', target: '' }],
  },
  ToggleVariants: {
    name: 'ToggleVariants',
    description: 'Full, required, label-only and control-only toggles',
    type: 'registry:example',
    component: ToggleVariants,
    code: `import { Bell } from 'lucide-react';

import { Toggle, ToggleContent, ToggleDescription, ToggleField, ToggleLabel } from '@/components/ui/toggle';

export default function Component() {
  return (
    <div className='grid gap-4'>
      <ToggleField>
        <Toggle defaultChecked />
        <ToggleContent>
          <ToggleLabel required icon={<Bell />}>
            Email alerts
          </ToggleLabel>
          <ToggleDescription>Sent to your registered address.</ToggleDescription>
        </ToggleContent>
      </ToggleField>
      <ToggleField>
        <Toggle />
        <ToggleContent>
          <ToggleLabel required>Accept terms</ToggleLabel>
        </ToggleContent>
      </ToggleField>
      <ToggleField>
        <Toggle defaultChecked />
        <ToggleContent>
          <ToggleLabel>Label only</ToggleLabel>
        </ToggleContent>
      </ToggleField>
      <Toggle aria-label='Control only' defaultChecked />
    </div>
  );
}`,
    files: [{ path: 'components/examples/toggle-demo.tsx', type: 'registry:example', target: '' }],
  },
  ToggleStatus: {
    name: 'ToggleStatus',
    description: 'Helper, error, warning and success descriptions',
    type: 'registry:example',
    component: ToggleStatus,
    code: `import { Toggle, ToggleContent, ToggleDescription, ToggleField, ToggleLabel } from '@/components/ui/toggle';

export default function Component() {
  return (
    <div className='grid gap-4'>
      <ToggleField>
        <Toggle defaultChecked />
        <ToggleContent>
          <ToggleLabel>Helper text</ToggleLabel>
          <ToggleDescription>Turn this on to receive weekly updates.</ToggleDescription>
        </ToggleContent>
      </ToggleField>
      <ToggleField>
        <Toggle />
        <ToggleContent>
          <ToggleLabel required>Error text</ToggleLabel>
          <ToggleDescription status='error'>This setting must be turned on.</ToggleDescription>
        </ToggleContent>
      </ToggleField>
      <ToggleField>
        <Toggle defaultChecked />
        <ToggleContent>
          <ToggleLabel>Warning text</ToggleLabel>
          <ToggleDescription status='warning'>Others can see your activity.</ToggleDescription>
        </ToggleContent>
      </ToggleField>
      <ToggleField>
        <Toggle defaultChecked />
        <ToggleContent>
          <ToggleLabel>Success text</ToggleLabel>
          <ToggleDescription status='success'>Your preference was saved.</ToggleDescription>
        </ToggleContent>
      </ToggleField>
      <ToggleField>
        <Toggle defaultChecked />
        <ToggleContent>
          <ToggleLabel>Info text</ToggleLabel>
          <ToggleDescription status='info'>Changes apply to all your devices.</ToggleDescription>
        </ToggleContent>
      </ToggleField>
    </div>
  );
}`,
    files: [{ path: 'components/examples/toggle-demo.tsx', type: 'registry:example', target: '' }],
  },
  ToggleListPattern: {
    name: 'ToggleListPattern',
    description: 'List rows where the whole row toggles, or only the toggle',
    type: 'registry:example',
    component: ToggleListPattern,
    code: `import { ToggleList, ToggleListItem } from '@/components/ui/toggle';

export default function Component() {
  return (
    <div className='grid max-w-sm gap-6'>
      <ToggleList>
        <ToggleListItem label='Push notifications' toggleProps={{ defaultChecked: true }} />
        <ToggleListItem label='Email digest' />
        <ToggleListItem label='Location access' />
      </ToggleList>
      <ToggleList>
        <ToggleListItem
          rowToggles={false}
          label='Dark theme'
          toggleProps={{ defaultChecked: true }}
        />
        <ToggleListItem rowToggles={false} label='Compact layout' />
      </ToggleList>
    </div>
  );
}`,
    files: [{ path: 'components/examples/toggle-demo.tsx', type: 'registry:example', target: '' }],
  },
  ToggleDisabled: {
    name: 'ToggleDisabled',
    description: 'Disabled toggle in both states',
    type: 'registry:example',
    component: ToggleDisabled,
    code: `import { Toggle, ToggleContent, ToggleDescription, ToggleField, ToggleLabel } from '@/components/ui/toggle';

export default function Component() {
  return (
    <div className='grid gap-4'>
      <ToggleField disabled>
        <Toggle defaultChecked />
        <ToggleContent>
          <ToggleLabel>Disabled, on</ToggleLabel>
        </ToggleContent>
      </ToggleField>
      <ToggleField disabled>
        <Toggle />
        <ToggleContent>
          <ToggleLabel>Disabled, off</ToggleLabel>
          <ToggleDescription>This setting is managed by your administrator.</ToggleDescription>
        </ToggleContent>
      </ToggleField>
    </div>
  );
}`,
    files: [{ path: 'components/examples/toggle-demo.tsx', type: 'registry:example', target: '' }],
  },
  // ── Card variants ──────────────────────────────
  CardElevated: {
    name: 'CardElevated',
    description: 'Outlined and elevated card variants',
    type: 'registry:example',
    component: CardElevated,
    code: `import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Body2 } from '@/components/ui/typography';

export default function Component() {
  return (
    <div className='grid w-full max-w-2xl gap-6 sm:grid-cols-2'>
      <Card variant='outlined'>
        <CardHeader>
          <CardTitle>Outlined</CardTitle>
        </CardHeader>
        <CardContent>
          <CardDescription>The default. A 1px neutral-100 border, no shadow.</CardDescription>
        </CardContent>
      </Card>
      <Card variant='elevated'>
        <CardHeader>
          <CardTitle>Elevated</CardTitle>
        </CardHeader>
        <CardContent>
          <CardDescription>Same border, plus the UX4G card shadow.</CardDescription>
        </CardContent>
      </Card>
    </div>
  );
}`,
    files: [{ path: 'components/examples/card-demo.tsx', type: 'registry:example', target: '' }],
  },
  // ── Avatar ──────────────────────────────
  avatar: {
    name: 'avatar',
    description:
      'Avatar with picture, initials or icon fallback, status and profile badges, and groups',
    type: 'registry:ui',
    component: Avatar,
    files: [{ path: 'components/ui/avatar.tsx', type: 'registry:ui', target: '' }],
  },
  AvatarDefault: {
    name: 'AvatarDefault',
    description: 'Picture, initials and icon fallbacks',
    type: 'registry:example',
    component: AvatarDefault,
    code: `import { User } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function Component() {
  return (
    <div className='flex items-center gap-4'>
      <Avatar>
        <AvatarFallback>SM</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>
          <User aria-hidden />
        </AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarImage src='/icon.svg' alt='Aarav Sharma' />
        <AvatarFallback>AS</AvatarFallback>
      </Avatar>
    </div>
  );
}`,
    files: [{ path: 'components/examples/avatar-demo.tsx', type: 'registry:example', target: '' }],
  },
  AvatarSizes: {
    name: 'AvatarSizes',
    description: 'All seven avatar sizes, xs to 3xl',
    type: 'registry:example',
    component: AvatarSizes,
    code: `import { Avatar, AvatarFallback } from '@/components/ui/avatar';

export default function Component() {
  return (
    <div className='flex items-end gap-4'>
      <Avatar size='xs'>
        <AvatarFallback>XS</AvatarFallback>
      </Avatar>
      <Avatar size='s'>
        <AvatarFallback>S</AvatarFallback>
      </Avatar>
      <Avatar size='m'>
        <AvatarFallback>M</AvatarFallback>
      </Avatar>
      <Avatar size='l'>
        <AvatarFallback>L</AvatarFallback>
      </Avatar>
      <Avatar size='xl'>
        <AvatarFallback>XL</AvatarFallback>
      </Avatar>
      <Avatar size='2xl'>
        <AvatarFallback>2XL</AvatarFallback>
      </Avatar>
      <Avatar size='3xl'>
        <AvatarFallback>3XL</AvatarFallback>
      </Avatar>
    </div>
  );
}`,
    files: [{ path: 'components/examples/avatar-demo.tsx', type: 'registry:example', target: '' }],
  },
  AvatarColors: {
    name: 'AvatarColors',
    description: 'Primary and neutral avatars',
    type: 'registry:example',
    component: AvatarColors,
    code: `import { Avatar, AvatarFallback } from '@/components/ui/avatar';

export default function Component() {
  return (
    <div className='flex items-center gap-4'>
      <Avatar color='primary' size='l'>
        <AvatarFallback>PR</AvatarFallback>
      </Avatar>
      <Avatar color='neutral' size='l'>
        <AvatarFallback>NE</AvatarFallback>
      </Avatar>
    </div>
  );
}`,
    files: [{ path: 'components/examples/avatar-demo.tsx', type: 'registry:example', target: '' }],
  },
  AvatarStatus: {
    name: 'AvatarStatus',
    description: 'Status avatars with a dot or icon badge',
    type: 'registry:example',
    component: AvatarStatus,
    code: `import { Check, CircleMinus, TriangleAlert, X } from 'lucide-react';
import { Avatar, AvatarBadge, AvatarFallback } from '@/components/ui/avatar';

export default function Component() {
  return (
    <div className='flex flex-col items-start gap-6'>
      <div className='flex items-center gap-4'>
        <Avatar variant='status'>
          <AvatarFallback>AS</AvatarFallback>
          <AvatarBadge type='dot' color='success' label='Online' />
        </Avatar>
        <Avatar variant='status'>
          <AvatarFallback>RK</AvatarFallback>
          <AvatarBadge type='dot' color='neutral' label='Offline' />
        </Avatar>
        <Avatar variant='status'>
          <AvatarFallback>PM</AvatarFallback>
          <AvatarBadge type='icon' color='warning' label='Busy'>
            <CircleMinus aria-hidden />
          </AvatarBadge>
        </Avatar>
        <Avatar variant='status'>
          <AvatarFallback>DU</AvatarFallback>
          <AvatarBadge type='icon' color='success' label='Available'>
            <Check aria-hidden />
          </AvatarBadge>
        </Avatar>
        <Avatar variant='status'>
          <AvatarFallback>VN</AvatarFallback>
          <AvatarBadge type='icon' color='error' label='Unavailable'>
            <X aria-hidden />
          </AvatarBadge>
        </Avatar>
        <Avatar variant='status'>
          <AvatarFallback>KS</AvatarFallback>
          <AvatarBadge type='icon' color='warning' label='Needs attention'>
            <TriangleAlert aria-hidden />
          </AvatarBadge>
        </Avatar>
      </div>
      <div className='flex items-center gap-4'>
        {(['s', 'm', 'l'] as const).map((size) => (
          <Avatar key={size} variant='status' size={size}>
            <AvatarFallback>AS</AvatarFallback>
            <AvatarBadge type='icon' color='success' label='Available'>
              <Check aria-hidden />
            </AvatarBadge>
          </Avatar>
        ))}
      </div>
    </div>
  );
}`,
    files: [{ path: 'components/examples/avatar-demo.tsx', type: 'registry:example', target: '' }],
  },
  AvatarProfile: {
    name: 'AvatarProfile',
    description: 'Profile avatars with a larger badge',
    type: 'registry:example',
    component: AvatarProfile,
    code: `import { Camera, Minus, Pencil, Shield } from 'lucide-react';
import { Avatar, AvatarBadge, AvatarFallback } from '@/components/ui/avatar';

export default function Component() {
  return (
    <div className='flex flex-col items-start gap-6'>
      <div className='flex items-center gap-4'>
        <Avatar variant='profile'>
          <AvatarFallback>AS</AvatarFallback>
          <AvatarBadge type='icon' color='primary' label='Verified'>
            <Shield aria-hidden />
          </AvatarBadge>
        </Avatar>
        <Avatar variant='profile'>
          <AvatarFallback>RK</AvatarFallback>
          <AvatarBadge type='icon' color='primary' label='Edit picture'>
            <Pencil aria-hidden />
          </AvatarBadge>
        </Avatar>
        <Avatar variant='profile'>
          <AvatarFallback>PM</AvatarFallback>
          <AvatarBadge type='icon' color='primary' label='Change photo'>
            <Camera aria-hidden />
          </AvatarBadge>
        </Avatar>
        <Avatar variant='profile'>
          <AvatarFallback>DU</AvatarFallback>
          <AvatarBadge type='icon' color='error' label='Remove picture'>
            <Minus aria-hidden />
          </AvatarBadge>
        </Avatar>
      </div>
      <div className='flex items-end gap-6'>
        {(['l', 'xl', '2xl', '3xl'] as const).map((size) => (
          <Avatar key={size} variant='profile' size={size}>
            <AvatarFallback>AS</AvatarFallback>
            <AvatarBadge type='icon' color='primary' label='Edit picture'>
              <Pencil aria-hidden />
            </AvatarBadge>
          </Avatar>
        ))}
      </div>
    </div>
  );
}`,
    files: [{ path: 'components/examples/avatar-demo.tsx', type: 'registry:example', target: '' }],
  },
  AvatarNumberDemo: {
    name: 'AvatarNumberDemo',
    description: 'Number avatars',
    type: 'registry:example',
    component: AvatarNumberDemo,
    code: `import { AvatarNumber } from '@/components/ui/avatar';

export default function Component() {
  return (
    <div className='flex items-center gap-4'>
      <AvatarNumber size='s'>+4</AvatarNumber>
      <AvatarNumber size='m'>+12</AvatarNumber>
      <AvatarNumber size='l'>+99</AvatarNumber>
    </div>
  );
}`,
    files: [{ path: 'components/examples/avatar-demo.tsx', type: 'registry:example', target: '' }],
  },
  AvatarGroupDemo: {
    name: 'AvatarGroupDemo',
    description: 'Stacked avatar groups with overflow count',
    type: 'registry:example',
    component: AvatarGroupDemo,
    code: `import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from '@/components/ui/avatar';

export default function Component() {
  return (
    <div className='flex flex-col items-start gap-6'>
      <AvatarGroup size='xs' aria-label='Reviewers'>
        <Avatar>
          <AvatarFallback>AS</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>RK</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>PM</AvatarFallback>
        </Avatar>
      </AvatarGroup>
      <AvatarGroup size='s' aria-label='Approvers'>
        <Avatar>
          <AvatarFallback>AS</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>RK</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarImage src='/icon.svg' alt='Dev User' />
          <AvatarFallback>DU</AvatarFallback>
        </Avatar>
      </AvatarGroup>
      <AvatarGroup size='m' max={3} aria-label='Team members'>
        <Avatar>
          <AvatarFallback>AS</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>RK</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>PM</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>DU</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>VN</AvatarFallback>
        </Avatar>
      </AvatarGroup>
    </div>
  );
}`,
    files: [{ path: 'components/examples/avatar-demo.tsx', type: 'registry:example', target: '' }],
  },
  // ── Accordion borderless ──────────────────────────────
  AccordionBorderless: {
    name: 'AccordionBorderless',
    description: 'Accordion without dividers',
    type: 'registry:example',
    component: AccordionBorderless,
    code: `import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';

export default function Component() {
  return (
    <Accordion type='single' collapsible className='w-full max-w-lg'>
      <AccordionItem borderless value='eligibility'>
        <AccordionTrigger>Who is eligible to apply?</AccordionTrigger>
        <AccordionContent>
          Any resident of India aged 18 or over holding a valid Aadhaar number.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem borderless value='documents'>
        <AccordionTrigger>What documents are required?</AccordionTrigger>
        <AccordionContent>
          Proof of identity, proof of address, and a recent passport-size photograph.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}`,
    files: [
      { path: 'components/examples/accordion-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  // ── Search trailing actions ──────────────────────────────
  SearchWithTrailingActions: {
    name: 'SearchWithTrailingActions',
    description: 'Search with voice, assistant and submit actions',
    type: 'registry:example',
    component: SearchWithTrailingActions,
    code: `import { Mic, Sparkles } from 'lucide-react';
import { Search, SearchActionButton, SearchButton } from '@/components/ui/search';

export default function Component() {
  return (
    <form role="search" className="w-full max-w-md" onSubmit={(e) => e.preventDefault()}>
      <Search
        size="l"
        label="Search for services"
        placeholder="Search for services"
        actions={
          <>
            <SearchActionButton aria-label="Voice search">
              <Mic aria-hidden />
            </SearchActionButton>
            <SearchActionButton aria-label="Ask the assistant">
              <Sparkles aria-hidden />
            </SearchActionButton>
          </>
        }
        trailing={<SearchButton aria-label="Search" />}
      />
    </form>
  );
}`,
    files: [{ path: 'components/examples/search-demo.tsx', type: 'registry:example', target: '' }],
  },
  // ── Empty state ──────────────────────────────
  'empty-state': {
    name: 'empty-state',
    description: 'Placeholder for empty lists and panels',
    type: 'registry:ui',
    component: EmptyState,
    files: [{ path: 'components/ui/empty-state.tsx', type: 'registry:ui', target: '' }],
  },
  EmptyStateDefault: {
    name: 'EmptyStateDefault',
    description: 'Illustration with a label',
    type: 'registry:example',
    component: EmptyStateDefault,
    code: `import { FileSearch } from 'lucide-react';
import {
  EmptyState,
  EmptyStateDescription,
  EmptyStateMedia,
  EmptyStateTitle,
} from '@/components/ui/empty-state';

export default function Component() {
  return (
    <EmptyState>
      <EmptyStateMedia />
      <EmptyStateTitle>No data</EmptyStateTitle>
    </EmptyState>
  );
}`,
    files: [
      { path: 'components/examples/empty-state-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  EmptyStateWithDescription: {
    name: 'EmptyStateWithDescription',
    description: 'Empty state with supporting copy',
    type: 'registry:example',
    component: EmptyStateWithDescription,
    code: `import { FileSearch } from 'lucide-react';
import {
  EmptyState,
  EmptyStateDescription,
  EmptyStateMedia,
  EmptyStateTitle,
} from '@/components/ui/empty-state';

export default function Component() {
  return (
    <EmptyState>
      <EmptyStateMedia />
      <EmptyStateTitle>No applications yet</EmptyStateTitle>
      <EmptyStateDescription>
        Applications you submit will appear here for tracking.
      </EmptyStateDescription>
    </EmptyState>
  );
}`,
    files: [
      { path: 'components/examples/empty-state-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  EmptyStateWithAction: {
    name: 'EmptyStateWithAction',
    description: 'Empty state with a primary action',
    type: 'registry:example',
    component: EmptyStateWithAction,
    code: `import { Plus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateMedia,
  EmptyStateTitle,
} from '@/components/ui/empty-state';

export default function Component() {
  return (
    <EmptyState>
      <EmptyStateMedia />
      <EmptyStateTitle>No grievances filed</EmptyStateTitle>
      <EmptyStateDescription>
        File a grievance and track its progress from this page.
      </EmptyStateDescription>
      <EmptyStateActions>
        <Button variant='filled' prefixIcon={<Plus />}>
          File a grievance
        </Button>
      </EmptyStateActions>
    </EmptyState>
  );
}`,
    files: [
      { path: 'components/examples/empty-state-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  EmptyStateCustomMedia: {
    name: 'EmptyStateCustomMedia',
    description: 'Empty state with a custom illustration',
    type: 'registry:example',
    component: EmptyStateCustomMedia,
    code: `import { FileSearch } from 'lucide-react';
import {
  EmptyState,
  EmptyStateDescription,
  EmptyStateMedia,
  EmptyStateTitle,
} from '@/components/ui/empty-state';

export default function Component() {
  return (
    <EmptyState>
      <EmptyStateMedia>
        <FileSearch className='size-16 text-neutral-300' aria-hidden />
      </EmptyStateMedia>
      <EmptyStateTitle>No results for “Aadhaar update”</EmptyStateTitle>
      <EmptyStateDescription>Check the spelling or try a broader term.</EmptyStateDescription>
    </EmptyState>
  );
}`,
    files: [
      { path: 'components/examples/empty-state-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  input: {
    name: 'input',
    description: 'Text field with sizes, validation states and icons',
    type: 'registry:ui',
    component: Input,
    files: [{ path: 'components/ui/input.tsx', type: 'registry:ui', target: '' }],
  },
  textarea: {
    name: 'textarea',
    description: 'Multi-line text field with a character counter',
    type: 'registry:ui',
    component: Textarea,
    files: [{ path: 'components/ui/textarea.tsx', type: 'registry:ui', target: '' }],
  },
  InputDefault: {
    name: 'InputDefault',
    description: 'Input with a label and description',
    type: 'registry:example',
    component: InputDefault,
    code: `import { Input, InputMessage } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function Component() {
  return (
    <div className='w-full max-w-[360px]'>
      <Label htmlFor='aadhaar' className='mb-2'>
        Aadhaar number
      </Label>
      <Input id='aadhaar' placeholder='XXXX XXXX XXXX' aria-describedby='aadhaar-help' />
      <InputMessage id='aadhaar-help'>Twelve digits, as printed on your card.</InputMessage>
    </div>
  );
}`,
    files: [{ path: 'components/examples/input-demo.tsx', type: 'registry:example', target: '' }],
  },
  InputSizes: {
    name: 'InputSizes',
    description: 'Small, medium, large and extra large, with helper text',
    type: 'registry:example',
    component: InputSizes,
    code: `import { Input, InputMessage } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function Component() {
  return (
    <div className='flex w-full max-w-[360px] flex-col gap-5'>
      <div>
        <Label htmlFor='size-s' className='mb-2'>
          Small — 32px
        </Label>
        <Input id='size-s' size='s' placeholder='Placeholder' aria-describedby='size-s-help' />
        <InputMessage id='size-s-help' size='s'>
          Helper text
        </InputMessage>
      </div>
      <div>
        <Label htmlFor='size-m' className='mb-2'>
          Medium — 40px
        </Label>
        <Input id='size-m' size='m' placeholder='Placeholder' aria-describedby='size-m-help' />
        <InputMessage id='size-m-help' size='m'>
          Helper text
        </InputMessage>
      </div>
      <div>
        <Label htmlFor='size-l' className='mb-2'>
          Large — 48px
        </Label>
        <Input id='size-l' size='l' placeholder='Placeholder' aria-describedby='size-l-help' />
        <InputMessage id='size-l-help' size='l'>
          Helper text
        </InputMessage>
      </div>
      <div>
        <Label htmlFor='size-xl' className='mb-2'>
          Extra large — 56px
        </Label>
        <Input id='size-xl' size='xl' placeholder='Placeholder' aria-describedby='size-xl-help' />
        <InputMessage id='size-xl-help' size='xl'>
          Helper text
        </InputMessage>
      </div>
    </div>
  );
}`,
    files: [{ path: 'components/examples/input-demo.tsx', type: 'registry:example', target: '' }],
  },
  InputStates: {
    name: 'InputStates',
    description: 'Error, success, warning and disabled states',
    type: 'registry:example',
    component: InputStates,
    code: `import { Input, InputMessage } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function Component() {
  return (
    <div className='flex w-full max-w-[360px] flex-col gap-5'>
      <div>
        <Label htmlFor='st-error' className='mb-2'>
          Error
        </Label>
        <Input id='st-error' status='error' defaultValue='1234' aria-describedby='st-error-help' />
        <InputMessage id='st-error-help' status='error'>
          Enter all twelve digits.
        </InputMessage>
      </div>
      <div>
        <Label htmlFor='st-success' className='mb-2'>
          Success
        </Label>
        <Input
          id='st-success'
          status='success'
          defaultValue='2345 6789 0123'
          aria-describedby='st-success-help'
        />
        <InputMessage id='st-success-help' status='success'>
          Verified with UIDAI.
        </InputMessage>
      </div>
      <div>
        <Label htmlFor='st-warning' className='mb-2'>
          Warning
        </Label>
        <Input
          id='st-warning'
          status='warning'
          defaultValue='2345 6789 0123'
          aria-describedby='st-warning-help'
        />
        <InputMessage id='st-warning-help' status='warning'>
          This number is already linked to a claim.
        </InputMessage>
      </div>
      <div>
        <Label htmlFor='st-disabled' className='mb-2'>
          Disabled
        </Label>
        <Input id='st-disabled' disabled defaultValue='Locked after submission' />
      </div>
    </div>
  );
}`,
    files: [{ path: 'components/examples/input-demo.tsx', type: 'registry:example', target: '' }],
  },
  InputWithIcons: {
    name: 'InputWithIcons',
    description: 'Leading icon, clear button and action buttons',
    type: 'registry:example',
    component: InputWithIcons,
    code: `import { Eye, EyeOff, Mail, Search as SearchIcon } from 'lucide-react';
import { ChangeEvent, useCallback, useState } from 'react';
import { Input, InputActionButton, InputActions } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function Component() {
  const [value, setValue] = useState('PM Kisan');
  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => setValue(e.target.value),
    [],
  );
  const handleClear = useCallback(() => setValue(''), []);
  const [visible, setVisible] = useState(false);
  const toggleVisible = useCallback(() => setVisible(v => !v), []);

  return (
    <div className='flex w-full max-w-[360px] flex-col gap-5'>
      <div>
        <Label htmlFor='icon-email' className='mb-2'>
          Email address
        </Label>
        <Input id='icon-email' type='email' prefixIcon={<Mail />} placeholder='name@example.in' />
      </div>
      <div>
        <Label htmlFor='icon-search' className='mb-2'>
          Search schemes
        </Label>
        <Input
          id='icon-search'
          prefixIcon={<SearchIcon />}
          value={value}
          onChange={handleChange}
          onClear={handleClear}
        />
      </div>
      <div>
        <Label htmlFor='icon-password' className='mb-2'>
          Password
        </Label>
        <Input
          id='icon-password'
          type={visible ? 'text' : 'password'}
          defaultValue='secret-pass'
          suffix={
            <InputActions>
              <InputActionButton
                aria-label={visible ? 'Hide password' : 'Show password'}
                onClick={toggleVisible}
              >
                {visible ? <EyeOff /> : <Eye />}
              </InputActionButton>
            </InputActions>
          }
        />
      </div>
    </div>
  );
}`,
    files: [{ path: 'components/examples/input-demo.tsx', type: 'registry:example', target: '' }],
  },
  TextareaDefault: {
    name: 'TextareaDefault',
    description: 'Multi-line field with a label',
    type: 'registry:example',
    component: TextareaDefault,
    code: `import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export default function Component() {
  return (
    <div className='w-full max-w-[420px]'>
      <Label htmlFor='grievance' className='mb-2'>
        Describe your grievance
      </Label>
      <Textarea id='grievance' placeholder='What happened, and when?' />
    </div>
  );
}`,
    files: [
      { path: 'components/examples/textarea-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  TextareaSizes: {
    name: 'TextareaSizes',
    description: 'Sizes s, m and l',
    type: 'registry:example',
    component: TextareaSizes,
    code: `import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export default function Component() {
  return (
    <div className='flex w-full max-w-[420px] flex-col gap-5'>
      {(['s', 'm', 'l'] as const).map(size => (
        <div key={size}>
          <Label htmlFor={\`ta-size-\${size}\`} className='mb-2'>
            Size {size}
          </Label>
          <Textarea
            id={\`ta-size-\${size}\`}
            size={size}
            placeholder='Type here'
            helpText='Helper text'
          />
        </div>
      ))}
    </div>
  );
}`,
    files: [
      { path: 'components/examples/textarea-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  TextareaWithCount: {
    name: 'TextareaWithCount',
    description: 'Character counter inside the field',
    type: 'registry:example',
    component: TextareaWithCount,
    code: `import { ChangeEvent, useCallback, useState } from 'react';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export default function Component() {
  const [value, setValue] = useState('');
  const handleChange = useCallback(
    (e: ChangeEvent<HTMLTextAreaElement>) => setValue(e.target.value),
    [],
  );

  return (
    <div className='w-full max-w-[420px]'>
      <Label htmlFor='counted' className='mb-2'>
        Summary
      </Label>
      <Textarea
        id='counted'
        showCount
        maxLength={200}
        value={value}
        onChange={handleChange}
        placeholder='Up to 200 characters'
      />
    </div>
  );
}`,
    files: [
      { path: 'components/examples/textarea-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  TextareaStates: {
    name: 'TextareaStates',
    description: 'Error, success, warning and disabled states',
    type: 'registry:example',
    component: TextareaStates,
    code: `import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export default function Component() {
  return (
    <div className='flex w-full max-w-[420px] flex-col gap-5'>
      <div>
        <Label htmlFor='ta-error' className='mb-2'>
          Error
        </Label>
        <Textarea
          id='ta-error'
          status='error'
          defaultValue='Too short'
          helpText='Give at least 50 characters of detail.'
        />
      </div>
      <div>
        <Label htmlFor='ta-success' className='mb-2'>
          Success
        </Label>
        <Textarea
          id='ta-success'
          status='success'
          defaultValue='Saved as draft.'
          helpText='Draft saved.'
        />
      </div>
      <div>
        <Label htmlFor='ta-warning' className='mb-2'>
          Warning
        </Label>
        <Textarea
          id='ta-warning'
          status='warning'
          defaultValue='Draft may be lost.'
          helpText='Unsaved changes expire in 10 minutes.'
        />
      </div>
      <div>
        <Label htmlFor='ta-disabled' className='mb-2'>
          Disabled
        </Label>
        <Textarea id='ta-disabled' disabled defaultValue='This field is locked.' />
      </div>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/textarea-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  'close-button': {
    name: 'close-button',
    description: 'Dismiss control for modals, toasts and panels',
    type: 'registry:ui',
    component: CloseButton,
    files: [{ path: 'components/ui/close-button.tsx', type: 'registry:ui', target: '' }],
  },
  CloseButtonDefault: {
    name: 'CloseButtonDefault',
    description: 'Default close button',
    type: 'registry:example',
    component: CloseButtonDefault,
    code: `import { CloseButton } from '@/components/ui/close-button';

export default function Component() {
  return <CloseButton label='Close dialog' />;
}`,
    files: [
      { path: 'components/examples/close-button-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  CloseButtonVariants: {
    name: 'CloseButtonVariants',
    description: 'Text, outlined and tonal variants',
    type: 'registry:example',
    component: CloseButtonVariants,
    code: `import { CloseButton } from '@/components/ui/close-button';
import { Label3 } from '@/components/ui/typography';

export default function Component() {
  return (
    <div className='flex items-center gap-6'>
      {(['text', 'outlined', 'tonal'] as const).map(variant => (
        <div key={variant} className='flex flex-col items-center gap-2'>
          <CloseButton variant={variant} label={\`Close (\${variant})\`} />
          <Label3 className='text-neutral-600'>{variant}</Label3>
        </div>
      ))}
    </div>
  );
}`,
    files: [
      { path: 'components/examples/close-button-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  CloseButtonSizes: {
    name: 'CloseButtonSizes',
    description: 'The 32, 40 and 48px sizes',
    type: 'registry:example',
    component: CloseButtonSizes,
    code: `import { CloseButton } from '@/components/ui/close-button';
import { Label3 } from '@/components/ui/typography';

export default function Component() {
  return (
    <div className='flex items-center gap-6'>
      {(['sm', 'md', 'lg'] as const).map(size => (
        <div key={size} className='flex flex-col items-center gap-2'>
          <CloseButton size={size} variant='outlined' label={\`Close (\${size})\`} />
          <Label3 className='text-neutral-600'>{size}</Label3>
        </div>
      ))}
    </div>
  );
}`,
    files: [
      { path: 'components/examples/close-button-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  CloseButtonDisabled: {
    name: 'CloseButtonDisabled',
    description: 'Disabled across all three variants',
    type: 'registry:example',
    component: CloseButtonDisabled,
    code: `import { CloseButton } from '@/components/ui/close-button';

export default function Component() {
  return (
    <div className='flex items-center gap-6'>
      <CloseButton disabled label='Close' />
      <CloseButton variant='outlined' disabled label='Close' />
      <CloseButton variant='tonal' disabled label='Close' />
    </div>
  );
}`,
    files: [
      { path: 'components/examples/close-button-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  'progress-circle': {
    name: 'progress-circle',
    description: 'Circular and half-circular progress indicator',
    type: 'registry:ui',
    component: ProgressCircle,
    files: [{ path: 'components/ui/progress-circle.tsx', type: 'registry:ui', target: '' }],
  },
  carousel: {
    name: 'carousel',
    description: 'Slideshow with indicators and accessible controls',
    type: 'registry:ui',
    component: Carousel,
    files: [{ path: 'components/ui/carousel.tsx', type: 'registry:ui', target: '' }],
  },
  'accessibility-widget': {
    name: 'accessibility-widget',
    description: 'Floating panel of reading adjustments',
    type: 'registry:ui',
    component: AccessibilityWidget,
    files: [{ path: 'components/ui/accessibility-widget.tsx', type: 'registry:ui', target: '' }],
  },
  navbar: {
    name: 'navbar',
    description: 'Government website header',
    type: 'registry:ui',
    component: Navbar,
    files: [{ path: 'components/ui/navbar.tsx', type: 'registry:ui', target: '' }],
  },
  ProgressCircleDefault: {
    name: 'ProgressCircleDefault',
    description: 'Circular progress at 40%',
    type: 'registry:example',
    component: ProgressCircleDefault,
    code: `import { ProgressCircle } from '@/components/ui/progress-circle';
import { Label3 } from '@/components/ui/typography';

export default function Component() {
  return <ProgressCircle value={40} />;
}`,
    files: [
      {
        path: 'components/examples/progress-circle-demo.tsx',
        type: 'registry:example',
        target: '',
      },
    ],
  },
  ProgressCircleSizes: {
    name: 'ProgressCircleSizes',
    description: 'Pixel sizes for inline use',
    type: 'registry:example',
    component: ProgressCircleSizes,
    code: `import { ProgressCircle } from '@/components/ui/progress-circle';
import { Label3 } from '@/components/ui/typography';

export default function Component() {
  return (
    <div className='flex flex-wrap items-end justify-center gap-8'>
      {([32, 48, 64, 96] as const).map(size => (
        <div key={size} className='flex flex-col items-center gap-2'>
          <ProgressCircle value={40} size={size} showValue={size >= 48} />
          <Label3 className='text-neutral-600'>{size}px</Label3>
        </div>
      ))}
    </div>
  );
}`,
    files: [
      {
        path: 'components/examples/progress-circle-demo.tsx',
        type: 'registry:example',
        target: '',
      },
    ],
  },
  ProgressCircleHalf: {
    name: 'ProgressCircleHalf',
    description: 'Half-circle shape',
    type: 'registry:example',
    component: ProgressCircleHalf,
    code: `import { ProgressCircle } from '@/components/ui/progress-circle';
import { Label3 } from '@/components/ui/typography';

export default function Component() {
  return (
    <div className='flex flex-wrap items-end justify-center gap-8'>
      <ProgressCircle value={40} size={96} shape='half' />
      <ProgressCircle value={72} size={140} shape='half' />
    </div>
  );
}`,
    files: [
      {
        path: 'components/examples/progress-circle-demo.tsx',
        type: 'registry:example',
        target: '',
      },
    ],
  },
  ProgressCircleWithLabel: {
    name: 'ProgressCircleWithLabel',
    description: 'Caption alongside the value',
    type: 'registry:example',
    component: ProgressCircleWithLabel,
    code: `import { ProgressCircle } from '@/components/ui/progress-circle';
import { Label3 } from '@/components/ui/typography';

export default function Component() {
  return (
    <div className='flex flex-wrap items-end justify-center gap-8'>
      <ProgressCircle value={40} label='Users' />
      <ProgressCircle value={40} size='xs' label='Uploading' />
    </div>
  );
}`,
    files: [
      {
        path: 'components/examples/progress-circle-demo.tsx',
        type: 'registry:example',
        target: '',
      },
    ],
  },
  CarouselDefault: {
    name: 'CarouselDefault',
    description: 'Carousel over light slides',
    type: 'registry:example',
    component: CarouselDefault,
    code: `import {
  Carousel,
  CarouselCaption,
  CarouselContent,
  CarouselIndicators,
  CarouselItem,
  CarouselNext,
  CarouselPlayPause,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Headline4 } from '@/components/ui/typography';

const SLIDES = [
  { title: 'Apply online', body: 'Start a new application from any device.' },
  { title: 'Track progress', body: 'Follow every stage with a reference number.' },
  { title: 'Collect your document', body: 'Download it or pick it up at a centre.' },
];

export default function Component() {
  return (
    <Carousel className='w-full max-w-[640px]' label='How it works'>
      <CarouselContent>
        {SLIDES.map(slide => (
          <CarouselItem key={slide.title}>
            <div className='flex h-[280px] items-center justify-center bg-neutral-50'>
              <Headline4 className='text-neutral-400'>{slide.title}</Headline4>
            </div>
            <CarouselCaption title={slide.title}>{slide.body}</CarouselCaption>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
      <CarouselIndicators />
    </Carousel>
  );
}`,
    files: [
      { path: 'components/examples/carousel-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  CarouselDark: {
    name: 'CarouselDark',
    description: 'Carousel over dark slides',
    type: 'registry:example',
    component: CarouselDark,
    code: `import {
  Carousel,
  CarouselCaption,
  CarouselContent,
  CarouselIndicators,
  CarouselItem,
  CarouselNext,
  CarouselPlayPause,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Headline4 } from '@/components/ui/typography';

const SLIDES = [
  { title: 'Apply online', body: 'Start a new application from any device.' },
  { title: 'Track progress', body: 'Follow every stage with a reference number.' },
  { title: 'Collect your document', body: 'Download it or pick it up at a centre.' },
];

export default function Component() {
  return (
    <Carousel variant='dark' className='w-full max-w-[640px]' label='How it works, dark slides'>
      <CarouselContent>
        {SLIDES.map(slide => (
          <CarouselItem key={slide.title}>
            <div className='bg-neutral flex h-[280px] items-center justify-center'>
              <Headline4 className='text-neutral-0/40'>{slide.title}</Headline4>
            </div>
            <CarouselCaption title={slide.title}>{slide.body}</CarouselCaption>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
      <CarouselIndicators />
    </Carousel>
  );
}`,
    files: [
      { path: 'components/examples/carousel-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  CarouselAutoPlay: {
    name: 'CarouselAutoPlay',
    description: 'Auto-advancing carousel with a pause control',
    type: 'registry:example',
    component: CarouselAutoPlay,
    code: `import {
  Carousel,
  CarouselCaption,
  CarouselContent,
  CarouselIndicators,
  CarouselItem,
  CarouselNext,
  CarouselPlayPause,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Headline4 } from '@/components/ui/typography';

const SLIDES = [
  { title: 'Apply online', body: 'Start a new application from any device.' },
  { title: 'Track progress', body: 'Follow every stage with a reference number.' },
  { title: 'Collect your document', body: 'Download it or pick it up at a centre.' },
];

export default function Component() {
  return (
    <Carousel
      autoPlayInterval={4000}
      className='w-full max-w-[640px]'
      label='How it works, advancing automatically'
    >
      <CarouselContent>
        {SLIDES.map(slide => (
          <CarouselItem key={slide.title}>
            <div className='flex h-[280px] items-center justify-center bg-neutral-50'>
              <Headline4 className='text-neutral-400'>{slide.title}</Headline4>
            </div>
            <CarouselCaption title={slide.title}>{slide.body}</CarouselCaption>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPlayPause />
      <CarouselPrevious />
      <CarouselNext />
      <CarouselIndicators />
    </Carousel>
  );
}`,
    files: [
      { path: 'components/examples/carousel-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  AccessibilityWidgetDefault: {
    name: 'AccessibilityWidgetDefault',
    description: 'Accessibility widget over a page of content',
    type: 'registry:example',
    component: AccessibilityWidgetDefault,
    code: `'use client';

import { AccessibilityWidget } from '@/components/ui/accessibility-widget';
import { Body1, Headline5 } from '@/components/ui/typography';

export default function Component() {
  return (
    <div className='relative h-[420px] w-full overflow-hidden rounded-md border border-neutral-100'>
      <div className='flex flex-col gap-3 p-6'>
        <Headline5>Apply for a ration card</Headline5>
        <Body1 className='max-w-[420px] text-neutral-600'>
          Adjust text size, spacing and contrast from the button in the corner. Settings apply to
          the whole page and are remembered.
        </Body1>
        <Body1>
          Read the{' '}
          <a href='#eligibility' className='text-primary underline'>
            eligibility criteria
          </a>{' '}
          before you begin.
        </Body1>
      </div>
      <AccessibilityWidget className='absolute right-4 bottom-4' />
    </div>
  );
}`,
    files: [
      {
        path: 'components/examples/accessibility-widget-demo.tsx',
        type: 'registry:example',
        target: '',
      },
    ],
  },
  NavbarDefault: {
    name: 'NavbarDefault',
    description: 'Header with utility bar, navigation and actions',
    type: 'registry:example',
    component: NavbarDefault,
    code: `'use client';

import { Search as SearchIcon } from 'lucide-react';
import { useCallback, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Navbar,
  NavbarActions,
  NavbarBrand,
  NavbarLink,
  NavbarMain,
  NavbarNav,
  NavbarLanguage,
  NavbarSeparator,
  NavbarSkipLink,
  NavbarTextSize,
  NavbarThemeToggle,
  NavbarToggle,
  NavbarUtilityBar,
} from '@/components/ui/navbar';
import { Label2, Title2 } from '@/components/ui/typography';

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'bn', label: 'বাংলা' },
  { code: 'ta', label: 'தமிழ்' },
];

const LINKS = [
  { label: 'About us', href: '#about' },
  { label: 'Citizen Corner', href: '#citizen', hasMenu: true },
  { label: 'Resources', href: '#resources', hasMenu: true },
];

export default function Component() {
  const [language, setLanguage] = useState('en');
  const handleLanguage = useCallback((code: string) => setLanguage(code), []);

  return (
    <div className='relative w-full overflow-hidden rounded-md border border-neutral-100'>
      <Navbar>
        <NavbarUtilityBar>
          <NavbarSkipLink href='#main-demo' />
          <NavbarSeparator />
          <NavbarTextSize />
          <NavbarSeparator />
          <NavbarThemeToggle />
          <NavbarSeparator />
          <NavbarLanguage languages={LANGUAGES} value={language} onSelect={handleLanguage} />
        </NavbarUtilityBar>

        <NavbarMain className='relative'>
          <NavbarBrand href='#home'>
            <Title2 className='text-primary font-semibold'>Sewa Setu</Title2>
          </NavbarBrand>

          <NavbarNav>
            {LINKS.map(link => (
              <NavbarLink
                key={link.label}
                href={link.href}
                hasMenu={link.hasMenu}
                active={link.label === 'About us'}
              >
                {link.label}
              </NavbarLink>
            ))}
          </NavbarNav>

          <NavbarActions>
            <Button variant='text' iconButton aria-label='Search'>
              <SearchIcon />
            </Button>
            <Button variant='outline' size='s' className='hidden sm:inline-flex'>
              Login
            </Button>
            <Button size='s' className='hidden sm:inline-flex'>
              Signup
            </Button>
            <NavbarToggle />
          </NavbarActions>
        </NavbarMain>
      </Navbar>

      <div id='main-demo' className='p-6'>
        <Label2 className='text-neutral-600'>
          Page content starts here. Tab from the top to reach the skip link.
        </Label2>
      </div>
    </div>
  );
}`,
    files: [{ path: 'components/examples/navbar-demo.tsx', type: 'registry:example', target: '' }],
  },
  chart: {
    name: 'chart',
    description: 'Chart.js charts with UX4G presentation defaults',
    type: 'registry:ui',
    component: Chart,
    files: [{ path: 'components/ui/chart.tsx', type: 'registry:ui', target: '' }],
  },
  ChartBar: {
    name: 'ChartBar',
    description: 'Grouped bar chart',
    type: 'registry:example',
    component: ChartBar,
    code: `'use client';

import { useMemo } from 'react';

import { Chart } from '@/components/ui/chart';

const MONTHS = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'];
const DISTRICTS = ['Pune', 'Nashik', 'Nagpur', 'Thane', 'Solapur'];

export default function Component() {
  const data = useMemo(
    () => ({
      labels: MONTHS,
      datasets: [
        { label: 'Applications received', data: [420, 405, 190, 140, 905, 730, 45] },
        { label: 'Applications cleared', data: [450, 840, 105, 505, 190, 350, 140] },
      ],
    }),
    [],
  );

  return (
    <Chart
      type='bar'
      data={data}
      title='Ration card applications by month'
      summary='Applications received against applications cleared, April to October.'
      className='max-w-[640px]'
    />
  );
}`,
    files: [{ path: 'components/examples/chart-demo.tsx', type: 'registry:example', target: '' }],
  },
  ChartHorizontalBar: {
    name: 'ChartHorizontalBar',
    description: 'Bar chart on the y axis',
    type: 'registry:example',
    component: ChartHorizontalBar,
    code: `'use client';

import { useMemo } from 'react';

import { Chart } from '@/components/ui/chart';

const MONTHS = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'];
const DISTRICTS = ['Pune', 'Nashik', 'Nagpur', 'Thane', 'Solapur'];

export default function Component() {
  const data = useMemo(
    () => ({
      labels: DISTRICTS,
      datasets: [{ label: 'Pending applications', data: [1240, 980, 760, 610, 340] }],
    }),
    [],
  );

  const options = useMemo(() => ({ indexAxis: 'y' as const }), []);

  return (
    <Chart
      type='bar'
      data={data}
      options={options}
      title='Pending applications by district'
      summary='Districts ordered by the size of their pending queue.'
      className='max-w-[640px]'
    />
  );
}`,
    files: [{ path: 'components/examples/chart-demo.tsx', type: 'registry:example', target: '' }],
  },
  ChartStackedBar: {
    name: 'ChartStackedBar',
    description: 'Stacked bar chart',
    type: 'registry:example',
    component: ChartStackedBar,
    code: `'use client';

import { useMemo } from 'react';

import { Chart } from '@/components/ui/chart';

const MONTHS = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'];
const DISTRICTS = ['Pune', 'Nashik', 'Nagpur', 'Thane', 'Solapur'];

export default function Component() {
  const data = useMemo(
    () => ({
      labels: MONTHS,
      datasets: [
        { label: 'Approved', data: [320, 380, 150, 120, 640, 520, 40] },
        { label: 'Rejected', data: [60, 55, 30, 15, 140, 120, 10] },
        { label: 'Awaiting documents', data: [40, 70, 25, 30, 125, 90, 12] },
      ],
    }),
    [],
  );

  const options = useMemo(() => ({ scales: { x: { stacked: true }, y: { stacked: true } } }), []);

  return (
    <Chart
      type='bar'
      data={data}
      options={options}
      title='Application outcomes by month'
      summary='Each month split into approved, rejected and awaiting documents.'
      className='max-w-[640px]'
    />
  );
}`,
    files: [{ path: 'components/examples/chart-demo.tsx', type: 'registry:example', target: '' }],
  },
  ChartLine: {
    name: 'ChartLine',
    description: 'Line chart against a target',
    type: 'registry:example',
    component: ChartLine,
    code: `'use client';

import { useMemo } from 'react';

import { Chart } from '@/components/ui/chart';

const MONTHS = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'];
const DISTRICTS = ['Pune', 'Nashik', 'Nagpur', 'Thane', 'Solapur'];

export default function Component() {
  const data = useMemo(
    () => ({
      labels: MONTHS,
      datasets: [
        { label: 'Median days to clear', data: [22, 19, 24, 21, 14, 12, 9] },
        { label: 'Target', data: [15, 15, 15, 15, 15, 15, 15] },
      ],
    }),
    [],
  );

  return (
    <Chart
      type='line'
      data={data}
      title='Median clearance time against target'
      summary='Median days to clear an application, compared with the 15-day service standard.'
      className='max-w-[640px]'
    />
  );
}`,
    files: [{ path: 'components/examples/chart-demo.tsx', type: 'registry:example', target: '' }],
  },
  ChartMultiAxisLine: {
    name: 'ChartMultiAxisLine',
    description: 'Two series on separate axes',
    type: 'registry:example',
    component: ChartMultiAxisLine,
    code: `'use client';

import { useMemo } from 'react';

import { Chart } from '@/components/ui/chart';

const MONTHS = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'];
const DISTRICTS = ['Pune', 'Nashik', 'Nagpur', 'Thane', 'Solapur'];

export default function Component() {
  const data = useMemo(
    () => ({
      labels: MONTHS,
      datasets: [
        { label: 'Applications', data: [420, 405, 190, 140, 905, 730, 45], yAxisID: 'y' },
        { label: 'Median days', data: [22, 19, 24, 21, 14, 12, 9], yAxisID: 'y1' },
      ],
    }),
    [],
  );

  const options = useMemo(
    () => ({
      scales: {
        y: { type: 'linear' as const, position: 'left' as const },
        y1: {
          type: 'linear' as const,
          position: 'right' as const,
          grid: { drawOnChartArea: false },
        },
      },
    }),
    [],
  );

  return (
    <Chart
      type='line'
      data={data}
      options={options}
      title='Volume against clearance time'
      summary='Application volume on the left axis, median days to clear on the right.'
      className='max-w-[640px]'
    />
  );
}`,
    files: [{ path: 'components/examples/chart-demo.tsx', type: 'registry:example', target: '' }],
  },
  ChartPie: {
    name: 'ChartPie',
    description: 'Pie chart',
    type: 'registry:example',
    component: ChartPie,
    code: `'use client';

import { useMemo } from 'react';

import { Chart } from '@/components/ui/chart';

const MONTHS = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'];
const DISTRICTS = ['Pune', 'Nashik', 'Nagpur', 'Thane', 'Solapur'];

export default function Component() {
  const data = useMemo(
    () => ({
      labels: ['Online', 'Seva Kendra', 'Post', 'Walk-in'],
      datasets: [{ label: 'Applications', data: [5820, 2410, 640, 1130] }],
    }),
    [],
  );

  return (
    <Chart
      type='pie'
      data={data}
      title='Applications by channel'
      summary='How applications reached the department.'
      height={300}
      className='max-w-[420px]'
    />
  );
}`,
    files: [{ path: 'components/examples/chart-demo.tsx', type: 'registry:example', target: '' }],
  },
  ChartDoughnut: {
    name: 'ChartDoughnut',
    description: 'Doughnut chart',
    type: 'registry:example',
    component: ChartDoughnut,
    code: `'use client';

import { useMemo } from 'react';

import { Chart } from '@/components/ui/chart';

const MONTHS = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'];
const DISTRICTS = ['Pune', 'Nashik', 'Nagpur', 'Thane', 'Solapur'];

export default function Component() {
  const data = useMemo(
    () => ({
      labels: ['Aadhaar', 'PAN', 'DigiLocker', 'Voter ID', 'Passport'],
      datasets: [{ label: 'Verifications', data: [4820, 2310, 1980, 940, 410] }],
    }),
    [],
  );

  return (
    <Chart
      type='doughnut'
      data={data}
      title='Verifications by document type'
      summary='Share of identity verifications by the document used.'
      height={300}
      className='max-w-[420px]'
    />
  );
}`,
    files: [{ path: 'components/examples/chart-demo.tsx', type: 'registry:example', target: '' }],
  },
  ChartPolarArea: {
    name: 'ChartPolarArea',
    description: 'Polar area chart',
    type: 'registry:example',
    component: ChartPolarArea,
    code: `'use client';

import { useMemo } from 'react';

import { Chart } from '@/components/ui/chart';

const MONTHS = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'];
const DISTRICTS = ['Pune', 'Nashik', 'Nagpur', 'Thane', 'Solapur'];

export default function Component() {
  const data = useMemo(
    () => ({
      labels: DISTRICTS,
      datasets: [{ label: 'Centres per lakh residents', data: [11, 9, 7, 6, 4] }],
    }),
    [],
  );

  return (
    <Chart
      type='polarArea'
      data={data}
      title='Service centres per lakh residents'
      summary='Centre density by district, compared on a common radius.'
      height={320}
      className='max-w-[420px]'
    />
  );
}`,
    files: [{ path: 'components/examples/chart-demo.tsx', type: 'registry:example', target: '' }],
  },
  ChartRadar: {
    name: 'ChartRadar',
    description: 'Radar chart comparing two profiles',
    type: 'registry:example',
    component: ChartRadar,
    code: `'use client';

import { useMemo } from 'react';

import { Chart } from '@/components/ui/chart';

const MONTHS = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'];
const DISTRICTS = ['Pune', 'Nashik', 'Nagpur', 'Thane', 'Solapur'];

export default function Component() {
  const data = useMemo(
    () => ({
      labels: ['Accessibility', 'Speed', 'Clarity', 'Coverage', 'Support'],
      datasets: [
        { label: 'This quarter', data: [82, 74, 68, 90, 61] },
        { label: 'Last quarter', data: [70, 66, 60, 84, 58] },
      ],
    }),
    [],
  );

  return (
    <Chart
      type='radar'
      data={data}
      title='Service quality scores'
      summary='Five service dimensions scored out of 100, this quarter against last.'
      height={340}
      className='max-w-[460px]'
    />
  );
}`,
    files: [{ path: 'components/examples/chart-demo.tsx', type: 'registry:example', target: '' }],
  },
  ChartScatter: {
    name: 'ChartScatter',
    description: 'Scatter chart',
    type: 'registry:example',
    component: ChartScatter,
    code: `'use client';

import { useMemo } from 'react';

import { Chart } from '@/components/ui/chart';

const MONTHS = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'];
const DISTRICTS = ['Pune', 'Nashik', 'Nagpur', 'Thane', 'Solapur'];

export default function Component() {
  const data = useMemo(
    () => ({
      datasets: [
        {
          label: 'Centres',
          data: [
            { x: 4, y: 22 },
            { x: 6, y: 19 },
            { x: 7, y: 24 },
            { x: 9, y: 14 },
            { x: 11, y: 12 },
            { x: 13, y: 9 },
          ],
        },
      ],
    }),
    [],
  );

  return (
    <Chart
      type='scatter'
      data={data}
      title='Centre density against clearance time'
      summary='Each point is a district: centres per lakh residents on the x axis, median days to clear on the y axis.'
      className='max-w-[640px]'
    />
  );
}`,
    files: [{ path: 'components/examples/chart-demo.tsx', type: 'registry:example', target: '' }],
  },
  ChartBubble: {
    name: 'ChartBubble',
    description: 'Bubble chart',
    type: 'registry:example',
    component: ChartBubble,
    code: `'use client';

import { useMemo } from 'react';

import { Chart } from '@/components/ui/chart';

const MONTHS = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'];
const DISTRICTS = ['Pune', 'Nashik', 'Nagpur', 'Thane', 'Solapur'];

export default function Component() {
  const data = useMemo(
    () => ({
      datasets: [
        {
          label: 'Districts',
          data: [
            { x: 4, y: 22, r: 18 },
            { x: 6, y: 19, r: 14 },
            { x: 9, y: 14, r: 11 },
            { x: 13, y: 9, r: 7 },
          ],
        },
      ],
    }),
    [],
  );

  return (
    <Chart
      type='bubble'
      data={data}
      title='Density, clearance time and population'
      summary='Centres per lakh on the x axis, median days on the y axis, bubble size is district population.'
      className='max-w-[640px]'
    />
  );
}`,
    files: [{ path: 'components/examples/chart-demo.tsx', type: 'registry:example', target: '' }],
  },
  table: {
    name: 'table',
    description: 'Data table with header, selectable rows, row headers and a footer',
    type: 'registry:ui',
    component: Table,
    files: [{ path: 'components/ui/table.tsx', type: 'registry:ui', target: '' }],
  },
  TableDefault: {
    name: 'TableDefault',
    description: 'Table with a caption and row headers',
    type: 'registry:example',
    component: TableDefault,
    code: `import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableRowHeader,
} from '@/components/ui/table';

const APPLICATIONS = [
  { id: 'ARN-4821', name: 'Aarav Sharma', scheme: 'Ration card', district: 'Pune' },
  { id: 'ARN-4822', name: 'Priya Nair', scheme: 'Scholarship', district: 'Nashik' },
  { id: 'ARN-4823', name: 'Rohan Gupta', scheme: 'Pension', district: 'Nagpur' },
];

export default function Component() {
  return (
    <Table>
      <TableCaption>Recent applications by district.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Reference</TableHead>
          <TableHead>Applicant</TableHead>
          <TableHead>Scheme</TableHead>
          <TableHead>District</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {APPLICATIONS.map(row => (
          <TableRow key={row.id}>
            <TableRowHeader>{row.id}</TableRowHeader>
            <TableCell>{row.name}</TableCell>
            <TableCell>{row.scheme}</TableCell>
            <TableCell>{row.district}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}`,
    files: [{ path: 'components/examples/table-demo.tsx', type: 'registry:example', target: '' }],
  },
  TableSelectable: {
    name: 'TableSelectable',
    description: 'Rows that can be checked, with the selected row highlighted',
    type: 'registry:example',
    component: TableSelectable,
    files: [{ path: 'components/examples/table-demo.tsx', type: 'registry:example', target: '' }],
  },
  TableRichCells: {
    name: 'TableRichCells',
    description: 'Avatars, ratings and actions inside cells, with a summary footer',
    type: 'registry:example',
    component: TableRichCells,
    files: [{ path: 'components/examples/table-demo.tsx', type: 'registry:example', target: '' }],
  },
  footer: {
    name: 'footer',
    description: 'Government site footer with link columns, socials and a bottom bar',
    type: 'registry:ui',
    component: Footer,
    files: [{ path: 'components/ui/footer.tsx', type: 'registry:ui', target: '' }],
  },
  FooterDefault: {
    name: 'FooterDefault',
    description: 'Full footer with brand, four link columns and attribution',
    type: 'registry:example',
    component: FooterDefault,
    files: [{ path: 'components/examples/footer-demo.tsx', type: 'registry:example', target: '' }],
  },
  'feedback-widget': {
    name: 'feedback-widget',
    description: 'Edge tab opening a feedback form with a five-point rating',
    type: 'registry:ui',
    component: FeedbackWidget,
    files: [{ path: 'components/ui/feedback-widget.tsx', type: 'registry:ui', target: '' }],
  },
  FeedbackWidgetDefault: {
    name: 'FeedbackWidgetDefault',
    description: 'The tab and its form, pinned inside the example',
    type: 'registry:example',
    component: FeedbackWidgetDefault,
    code: `'use client';

import { useCallback } from 'react';

import { FeedbackWidget, IFeedbackValue } from '@/components/ui/feedback-widget';

export default function Component() {
  const handleSubmit = useCallback((value: IFeedbackValue) => {
    console.info(value);
  }, []);

  return <FeedbackWidget onSubmit={handleSubmit} footer='Powered by UX4G' />;
}`,
    files: [
      {
        path: 'components/examples/feedback-widget-demo.tsx',
        type: 'registry:example',
        target: '',
      },
    ],
  },
  FeedbackRatingDefault: {
    name: 'FeedbackRatingDefault',
    description: 'The five-point rating scale on its own',
    type: 'registry:example',
    component: FeedbackRatingDefault,
    code: `'use client';

import { useCallback, useState } from 'react';

import { FeedbackRating } from '@/components/ui/feedback-widget';

export default function Component() {
  const [rating, setRating] = useState<number | null>(4);
  const handleChange = useCallback((value: number) => setRating(value), []);

  return <FeedbackRating value={rating} onChange={handleChange} />;
}`,
    files: [
      {
        path: 'components/examples/feedback-widget-demo.tsx',
        type: 'registry:example',
        target: '',
      },
    ],
  },
  calendar: {
    name: 'calendar',
    description: 'Date grid with day, month and decade views and full keyboard support',
    type: 'registry:ui',
    component: Calendar,
    files: [{ path: 'components/ui/calendar.tsx', type: 'registry:ui', target: '' }],
  },
  CalendarDefault: {
    name: 'CalendarDefault',
    description: 'One month with the month, year and view controls',
    type: 'registry:example',
    component: CalendarDefault,
    code: `'use client';

import { useState } from 'react';

import { Calendar } from '@/components/ui/calendar';

export default function Component() {
  const [date, setDate] = useState<Date | null>(null);

  return <Calendar value={date} onValueChange={setDate} showViewControls />;
}`,
    files: [
      { path: 'components/examples/calendar-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  CalendarRange: {
    name: 'CalendarRange',
    description: 'Two months side by side for choosing a span',
    type: 'registry:example',
    component: CalendarRange,
    code: `'use client';

import { useState } from 'react';

import { Calendar, IDateRange } from '@/components/ui/calendar';

export default function Component() {
  const [range, setRange] = useState<IDateRange>({ from: null, to: null });

  return <Calendar months={2} range={range} onRangeChange={setRange} />;
}`,
    files: [
      { path: 'components/examples/calendar-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  CalendarMonthView: {
    name: 'CalendarMonthView',
    description: 'Opens on the twelve months of a year',
    type: 'registry:example',
    component: CalendarMonthView,
    files: [
      { path: 'components/examples/calendar-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  CalendarYearView: {
    name: 'CalendarYearView',
    description: 'Opens on a decade of years',
    type: 'registry:example',
    component: CalendarYearView,
    files: [
      { path: 'components/examples/calendar-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  CalendarBounded: {
    name: 'CalendarBounded',
    description: 'Days outside min and max are disabled',
    type: 'registry:example',
    component: CalendarBounded,
    files: [
      { path: 'components/examples/calendar-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  'time-picker': {
    name: 'time-picker',
    description: 'Hour, minute and second columns driven as listboxes',
    type: 'registry:ui',
    component: TimePicker,
    files: [{ path: 'components/ui/time-picker.tsx', type: 'registry:ui', target: '' }],
  },
  TimePickerDefault: {
    name: 'TimePickerDefault',
    description: 'Three columns with the value echoed above them',
    type: 'registry:example',
    component: TimePickerDefault,
    code: `'use client';

import { useState } from 'react';

import { ITimeValue, TimePicker } from '@/components/ui/time-picker';

export default function Component() {
  const [time, setTime] = useState<ITimeValue>({ hours: 9, minutes: 30, seconds: 0 });

  return <TimePicker value={time} onValueChange={setTime} showHeader />;
}`,
    files: [
      { path: 'components/examples/time-picker-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  TimePickerNoSeconds: {
    name: 'TimePickerNoSeconds',
    description: 'Hours and minutes only',
    type: 'registry:example',
    component: TimePickerNoSeconds,
    files: [
      { path: 'components/examples/time-picker-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  'date-picker': {
    name: 'date-picker',
    description: 'Date, range, time and date-time pickers behind a field or icon trigger',
    type: 'registry:ui',
    component: DatePicker,
    files: [{ path: 'components/ui/date-picker.tsx', type: 'registry:ui', target: '' }],
  },
  DatePickerDefault: {
    name: 'DatePickerDefault',
    description: 'Single date behind the field trigger',
    type: 'registry:example',
    component: DatePickerDefault,
    code: `'use client';

import { useState } from 'react';

import { DatePicker } from '@/components/ui/date-picker';

export default function Component() {
  const [date, setDate] = useState<Date | null>(null);

  return <DatePicker value={date} onValueChange={setDate} />;
}`,
    files: [
      { path: 'components/examples/date-picker-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  DatePickerTriggers: {
    name: 'DatePickerTriggers',
    description: 'The field trigger next to the icon-button trigger',
    type: 'registry:example',
    component: DatePickerTriggers,
    files: [
      { path: 'components/examples/date-picker-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  DateRangePickerDefault: {
    name: 'DateRangePickerDefault',
    description: 'Two-month span picker that stays open until both ends are set',
    type: 'registry:example',
    component: DateRangePickerDefault,
    code: `'use client';

import { useState } from 'react';

import { IDateRange } from '@/components/ui/calendar';
import { DateRangePicker } from '@/components/ui/date-picker';

export default function Component() {
  const [range, setRange] = useState<IDateRange>({ from: null, to: null });

  return <DateRangePicker value={range} onValueChange={setRange} />;
}`,
    files: [
      { path: 'components/examples/date-picker-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  TimePickerFieldDefault: {
    name: 'TimePickerFieldDefault',
    description: 'Time of day behind a field trigger, committed with Ok',
    type: 'registry:example',
    component: TimePickerFieldDefault,
    code: `'use client';

import { useState } from 'react';

import { TimePickerField } from '@/components/ui/date-picker';
import { ITimeValue } from '@/components/ui/time-picker';

export default function Component() {
  const [time, setTime] = useState<ITimeValue | null>(null);

  return <TimePickerField value={time} onValueChange={setTime} />;
}`,
    files: [
      { path: 'components/examples/date-picker-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  DateTimePickerDefault: {
    name: 'DateTimePickerDefault',
    description: 'Calendar and clock on one surface, committed together',
    type: 'registry:example',
    component: DateTimePickerDefault,
    code: `'use client';

import { useState } from 'react';

import { DateTimePicker } from '@/components/ui/date-picker';

export default function Component() {
  const [value, setValue] = useState<Date | null>(null);

  return <DateTimePicker value={value} onValueChange={setValue} showSeconds={false} />;
}`,
    files: [
      { path: 'components/examples/date-picker-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  slider: {
    name: 'slider',
    description:
      'Single or range slider in small and medium sizes with label row, value, description, min and max inputs and step marks',
    type: 'registry:ui',
    component: Slider,
    files: [{ path: 'components/ui/slider.tsx', type: 'registry:ui', target: '' }],
  },
  SliderDefault: {
    name: 'SliderDefault',
    description: 'Single-value slider',
    type: 'registry:example',
    component: SliderDefault,
    code: `'use client';

import { useId, useState } from 'react';

import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';

export default function Component() {
  const [value, setValue] = useState([40]);
  const labelId = useId();

  return (
    <div className='w-full max-w-[360px]'>
      <Label id={labelId} className='mb-3 block'>Household income share</Label>
      <Slider aria-labelledby={labelId} value={value} onValueChange={setValue} showLabels />
    </div>
  );
}`,
    files: [{ path: 'components/examples/slider-demo.tsx', type: 'registry:example', target: '' }],
  },
  SliderRange: {
    name: 'SliderRange',
    description: 'Two-thumb range',
    type: 'registry:example',
    component: SliderRange,
    code: `'use client';

import { useId, useState } from 'react';

import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';

export default function Component() {
  const [value, setValue] = useState([25, 75]);
  const labelId = useId();

  return (
    <div className='w-full max-w-[360px]'>
      <Label id={labelId} className='mb-3 block'>Age range</Label>
      <Slider aria-labelledby={labelId} value={value} onValueChange={setValue} showLabels />
    </div>
  );
}`,
    files: [{ path: 'components/examples/slider-demo.tsx', type: 'registry:example', target: '' }],
  },
  SliderFormatted: {
    name: 'SliderFormatted',
    description: 'Custom value formatting',
    type: 'registry:example',
    component: SliderFormatted,
    code: `'use client';

import { useCallback, useId, useState } from 'react';

import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';

export default function Component() {
  const [value, setValue] = useState([20000, 65000]);
  const labelId = useId();
  const formatRupees = useCallback((amount: number) => \`₹\${amount.toLocaleString('en-IN')}\`, []);

  return (
    <div className='w-full max-w-[360px]'>
      <Label id={labelId} className='mb-3 block'>Annual income</Label>
      <Slider
        aria-labelledby={labelId}
        value={value}
        onValueChange={setValue}
        min={0}
        max={100000}
        step={5000}
        showLabels
        formatValue={formatRupees}
      />
    </div>
  );
}`,
    files: [{ path: 'components/examples/slider-demo.tsx', type: 'registry:example', target: '' }],
  },
  SliderDisabled: {
    name: 'SliderDisabled',
    description: 'Disabled state',
    type: 'registry:example',
    component: SliderDisabled,
    code: `'use client';

import { useId } from 'react';

import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';

export default function Component() {
  const labelId = useId();

  return (
    <div className='w-full max-w-[360px]'>
      <Label id={labelId} className='mb-3 block'>Locked after submission</Label>
      <Slider aria-labelledby={labelId} defaultValue={[30, 60]} showLabels disabled />
    </div>
  );
}`,
    files: [{ path: 'components/examples/slider-demo.tsx', type: 'registry:example', target: '' }],
  },
  SliderSizes: {
    name: 'SliderSizes',
    description: 'Small and medium sizes',
    type: 'registry:example',
    component: SliderSizes,
    code: `'use client';

import {
  Slider,
  SliderField,
  SliderHeader,
  SliderLabel,
  SliderValue,
} from '@/components/ui/slider';

export default function Component() {
  return (
    <div className='grid w-full max-w-[360px] gap-8'>
      <SliderField size='s' defaultValue={[40]}>
        <SliderHeader>
          <SliderLabel>Small</SliderLabel>
          <SliderValue />
        </SliderHeader>
        <Slider />
      </SliderField>
      <SliderField size='m' defaultValue={[40]}>
        <SliderHeader>
          <SliderLabel>Medium</SliderLabel>
          <SliderValue />
        </SliderHeader>
        <Slider />
      </SliderField>
    </div>
  );
}`,
    files: [{ path: 'components/examples/slider-demo.tsx', type: 'registry:example', target: '' }],
  },
  SliderWithLabel: {
    name: 'SliderWithLabel',
    description: 'Label row with required marker, icon, value and description',
    type: 'registry:example',
    component: SliderWithLabel,
    code: `'use client';

import { Info } from 'lucide-react';

import {
  Slider,
  SliderDescription,
  SliderField,
  SliderHeader,
  SliderLabel,
  SliderValue,
} from '@/components/ui/slider';

export default function Component() {
  return (
    <SliderField className='max-w-[360px]' defaultValue={[60]}>
      <SliderHeader>
        <SliderLabel required icon={<Info />}>
          Processing priority
        </SliderLabel>
        <SliderValue />
      </SliderHeader>
      <Slider />
      <SliderDescription icon={<Info />}>Higher priority applications are reviewed first.</SliderDescription>
    </SliderField>
  );
}`,
    files: [{ path: 'components/examples/slider-demo.tsx', type: 'registry:example', target: '' }],
  },
  SliderWithInput: {
    name: 'SliderWithInput',
    description: 'Slider with an editable value box',
    type: 'registry:example',
    component: SliderWithInput,
    code: `'use client';

import { Slider, SliderField, SliderHeader, SliderInputs, SliderLabel } from '@/components/ui/slider';

export default function Component() {
  return (
    <SliderField className='max-w-[360px]' size='m' defaultValue={[50]}>
      <SliderHeader>
        <SliderLabel>Volume</SliderLabel>
        <SliderInputs />
      </SliderHeader>
      <Slider />
    </SliderField>
  );
}`,
    files: [{ path: 'components/examples/slider-demo.tsx', type: 'registry:example', target: '' }],
  },
  SliderWithSteps: {
    name: 'SliderWithSteps',
    description: 'Step marks under the track',
    type: 'registry:example',
    component: SliderWithSteps,
    code: `'use client';

import {
  Slider,
  SliderField,
  SliderHeader,
  SliderLabel,
  SliderValue,
} from '@/components/ui/slider';

export default function Component() {
  return (
    <SliderField className='max-w-[360px]' defaultValue={[40]} step={10}>
      <SliderHeader>
        <SliderLabel>Satisfaction</SliderLabel>
        <SliderValue />
      </SliderHeader>
      <Slider showSteps />
    </SliderField>
  );
}`,
    files: [{ path: 'components/examples/slider-demo.tsx', type: 'registry:example', target: '' }],
  },
  SliderRangeValue: {
    name: 'SliderRangeValue',
    description: 'Dual slider with minimum and maximum value badges',
    type: 'registry:example',
    component: SliderRangeValue,
    code: `'use client';

import {
  Slider,
  SliderDescription,
  SliderField,
  SliderHeader,
  SliderLabel,
  SliderValue,
} from '@/components/ui/slider';

export default function Component() {
  return (
    <SliderField className='max-w-[360px]' defaultValue={[20, 70]} step={10}>
      <SliderHeader>
        <SliderLabel>Budget share</SliderLabel>
      </SliderHeader>
      <SliderValue />
      <Slider showSteps />
      <SliderDescription>The minimum and maximum show at the ends of the row.</SliderDescription>
    </SliderField>
  );
}`,
    files: [{ path: 'components/examples/slider-demo.tsx', type: 'registry:example', target: '' }],
  },
  SliderRangeField: {
    name: 'SliderRangeField',
    description: 'Dual slider with step marks, min and max inputs',
    type: 'registry:example',
    component: SliderRangeField,
    code: `'use client';

import { Info } from 'lucide-react';

import {
  Slider,
  SliderDescription,
  SliderField,
  SliderHeader,
  SliderInputs,
  SliderLabel,
} from '@/components/ui/slider';

export default function Component() {
  return (
    <SliderField className='max-w-[360px]' defaultValue={[20, 70]} step={10}>
      <SliderHeader>
        <SliderLabel required icon={<Info />}>
          Age range
        </SliderLabel>
      </SliderHeader>
      <SliderInputs />
      <Slider showSteps />
      <SliderDescription>Drag the thumbs or type a minimum and maximum.</SliderDescription>
    </SliderField>
  );
}`,
    files: [{ path: 'components/examples/slider-demo.tsx', type: 'registry:example', target: '' }],
  },
  TimePicker12Hour: {
    name: 'TimePicker12Hour',
    description: 'Twelve-hour clock with an AM/PM column',
    type: 'registry:example',
    component: TimePicker12Hour,
    code: `'use client';

import { useState } from 'react';

import { ITimeValue, TimePicker } from '@/components/ui/time-picker';

export default function Component() {
  const [time, setTime] = useState<ITimeValue>({ hours: 14, minutes: 30, seconds: 0 });

  return (
    <TimePicker
      value={time}
      onValueChange={setTime}
      hourCycle={12}
      showSeconds={false}
      showHeader
    />
  );
}`,
    files: [
      { path: 'components/examples/time-picker-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  DateTimePicker12Hour: {
    name: 'DateTimePicker12Hour',
    description: 'Combined picker on a twelve-hour clock',
    type: 'registry:example',
    component: DateTimePicker12Hour,
    code: `'use client';

import { useState } from 'react';

import { DateTimePicker } from '@/components/ui/date-picker';

export default function Component() {
  const [value, setValue] = useState<Date | null>(null);

  return (
    <DateTimePicker value={value} onValueChange={setValue} hourCycle={12} showSeconds={false} />
  );
}`,
    files: [
      { path: 'components/examples/date-picker-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  FormFieldDefault: {
    name: 'FormFieldDefault',
    description: 'Labelled field with helper text',
    type: 'registry:example',
    component: FormFieldDefault,
    code: `import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';

export default function Component() {
  return (
    <div className='w-full max-w-[360px]'>
      <FormField label='Full name' helpText='As printed on your Aadhaar card.' required>
        <Input placeholder='Enter full name' autoComplete='name' />
      </FormField>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/form-field-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  FormFieldStatuses: {
    name: 'FormFieldStatuses',
    description: 'Error, success, warning and disabled fields',
    type: 'registry:example',
    component: FormFieldStatuses,
    code: `import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';

export default function Component() {
  return (
    <div className='flex w-full max-w-[360px] flex-col gap-5'>
      <FormField label='PIN code' status='error' helpText='Enter all six digits.'>
        <Input defaultValue='1100' inputMode='numeric' />
      </FormField>
      <FormField label='Mobile number' status='success' helpText='Verified by OTP.'>
        <Input defaultValue='98765 43210' type='tel' />
      </FormField>
      <FormField label='Email address' status='warning' helpText='Another account uses this email.'>
        <Input defaultValue='priya@example.in' type='email' />
      </FormField>
      <FormField label='Application number' disabled>
        <Input defaultValue='DL-2026-004512' />
      </FormField>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/form-field-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  FormFieldControls: {
    name: 'FormFieldControls',
    description: 'Fields around a select and a textarea',
    type: 'registry:example',
    component: FormFieldControls,
    code: `import { FormField } from '@/components/ui/form-field';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

export default function Component() {
  return (
    <div className='flex w-full max-w-[360px] flex-col gap-5'>
      <FormField label='State' required>
        <Select placeholder='Choose a state'>
          <option value='KA'>Karnataka</option>
          <option value='KL'>Kerala</option>
          <option value='TN'>Tamil Nadu</option>
        </Select>
      </FormField>
      <FormField label='Reason for the request' helpText='One or two sentences.' optional>
        <Textarea />
      </FormField>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/form-field-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  FormFieldGroupDemo: {
    name: 'FormFieldGroupDemo',
    description: 'Groups of related fields',
    type: 'registry:example',
    component: FormFieldGroupDemo,
    code: `import { FormField, FormFieldGroup } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

export default function Component() {
  return (
    <div className='flex w-full max-w-[360px] flex-col gap-6'>
      <FormFieldGroup
        legend='Date of birth'
        helpText='For example, 15 08 1992.'
        layout='row'
        required
      >
        <FormField label='Day' required>
          <Input placeholder='DD' inputMode='numeric' autoComplete='bday-day' />
        </FormField>
        <FormField label='Month' required>
          <Input placeholder='MM' inputMode='numeric' autoComplete='bday-month' />
        </FormField>
        <FormField label='Year' required>
          <Input placeholder='YYYY' inputMode='numeric' autoComplete='bday-year' />
        </FormField>
      </FormFieldGroup>
      <FormFieldGroup legend='How should we contact you?'>
        <RadioGroup defaultValue='sms' aria-label='How should we contact you?'>
          <div className='flex items-center gap-2'>
            <RadioGroupItem id='contact-sms' value='sms' />
            <Label htmlFor='contact-sms'>SMS</Label>
          </div>
          <div className='flex items-center gap-2'>
            <RadioGroupItem id='contact-email' value='email' />
            <Label htmlFor='contact-email'>Email</Label>
          </div>
        </RadioGroup>
      </FormFieldGroup>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/form-field-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  SelectDefault: {
    name: 'SelectDefault',
    description: 'Native select with a placeholder',
    type: 'registry:example',
    component: SelectDefault,
    code: `import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';

export default function Component() {
  return (
    <div className='w-full max-w-[360px]'>
      <Label htmlFor='select-state' className='mb-2'>
        State
      </Label>
      <Select id='select-state' placeholder='Choose a state'>
        <option value='KA'>Karnataka</option>
        <option value='KL'>Kerala</option>
        <option value='MH'>Maharashtra</option>
        <option value='TN'>Tamil Nadu</option>
      </Select>
    </div>
  );
}`,
    files: [{ path: 'components/examples/select-demo.tsx', type: 'registry:example', target: '' }],
  },
  SelectSizes: {
    name: 'SelectSizes',
    description: 'Small, medium and large selects',
    type: 'registry:example',
    component: SelectSizes,
    code: `import { Select } from '@/components/ui/select';

export default function Component() {
  return (
    <div className='flex w-full max-w-[360px] flex-col gap-4'>
      <Select size='s' aria-label='Small select' placeholder='Small'>
        <option value='1'>One</option>
        <option value='2'>Two</option>
      </Select>
      <Select size='m' aria-label='Medium select' placeholder='Medium'>
        <option value='1'>One</option>
        <option value='2'>Two</option>
      </Select>
      <Select size='l' aria-label='Large select' placeholder='Large'>
        <option value='1'>One</option>
        <option value='2'>Two</option>
      </Select>
    </div>
  );
}`,
    files: [{ path: 'components/examples/select-demo.tsx', type: 'registry:example', target: '' }],
  },
  SelectGroups: {
    name: 'SelectGroups',
    description: 'Select with grouped options',
    type: 'registry:example',
    component: SelectGroups,
    code: `import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';

export default function Component() {
  return (
    <div className='w-full max-w-[360px]'>
      <Label htmlFor='select-document' className='mb-2'>
        Proof document
      </Label>
      <Select id='select-document' placeholder='Choose a document'>
        <optgroup label='Identity'>
          <option value='aadhaar'>Aadhaar card</option>
          <option value='pan'>PAN card</option>
        </optgroup>
        <optgroup label='Address'>
          <option value='electricity'>Electricity bill</option>
          <option value='rent'>Rent agreement</option>
        </optgroup>
      </Select>
    </div>
  );
}`,
    files: [{ path: 'components/examples/select-demo.tsx', type: 'registry:example', target: '' }],
  },
  SelectStates: {
    name: 'SelectStates',
    description: 'Error and disabled selects',
    type: 'registry:example',
    component: SelectStates,
    code: `import { InputMessage } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';

export default function Component() {
  return (
    <div className='flex w-full max-w-[360px] flex-col gap-5'>
      <div>
        <Label htmlFor='select-error' className='mb-2'>
          District
        </Label>
        <Select
          id='select-error'
          status='error'
          placeholder='Choose a district'
          aria-describedby='select-error-help'
        >
          <option value='mysuru'>Mysuru</option>
          <option value='udupi'>Udupi</option>
        </Select>
        <InputMessage id='select-error-help' status='error'>
          Choose the district you live in.
        </InputMessage>
      </div>
      <div>
        <Label htmlFor='select-disabled' className='mb-2'>
          Taluk
        </Label>
        <Select id='select-disabled' placeholder='Choose a district first' disabled />
      </div>
    </div>
  );
}`,
    files: [{ path: 'components/examples/select-demo.tsx', type: 'registry:example', target: '' }],
  },
  InputAadhaarDefault: {
    name: 'InputAadhaarDefault',
    description: 'Aadhaar number input',
    type: 'registry:example',
    component: InputAadhaarDefault,
    code: `import { FormField } from '@/components/ui/form-field';
import { InputAadhaar } from '@/components/ui/input-aadhaar';

export default function Component() {
  return (
    <div className='w-full max-w-[360px]'>
      <FormField label='Aadhaar number' required>
        <InputAadhaar />
      </FormField>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/input-aadhaar-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  InputAadhaarValidation: {
    name: 'InputAadhaarValidation',
    description: 'Aadhaar input with check digit validation',
    type: 'registry:example',
    component: InputAadhaarValidation,
    code: `'use client';

import { useState } from 'react';

import { FormField } from '@/components/ui/form-field';
import { InputAadhaar, isValidAadhaar } from '@/components/ui/input-aadhaar';

export default function Component() {
  const [digits, setDigits] = useState('234567890123');
  const complete = digits.length === 12;
  const invalid = complete && !isValidAadhaar(digits);

  return (
    <div className='w-full max-w-[360px]'>
      <FormField
        label='Aadhaar number'
        status={invalid ? 'error' : 'default'}
        helpText={
          invalid ? 'Check the number: a digit looks wrong.' : 'Twelve digits, as on your card.'
        }
        required
      >
        <InputAadhaar value={digits} onValueChange={setDigits} />
      </FormField>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/input-aadhaar-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  InputAadhaarMasked: {
    name: 'InputAadhaarMasked',
    description: 'Masked Aadhaar number',
    type: 'registry:example',
    component: InputAadhaarMasked,
    code: `import { maskAadhaar } from '@/components/ui/input-aadhaar';
import { Body2 } from '@/components/ui/typography';

export default function Component() {
  return <Body2>Linked Aadhaar: {maskAadhaar('234567890124')}</Body2>;
}`,
    files: [
      { path: 'components/examples/input-aadhaar-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  InputPanCardDefault: {
    name: 'InputPanCardDefault',
    description: 'PAN input',
    type: 'registry:example',
    component: InputPanCardDefault,
    code: `import { FormField } from '@/components/ui/form-field';
import { InputPanCard } from '@/components/ui/input-pan-card';

export default function Component() {
  return (
    <div className='w-full max-w-[360px]'>
      <FormField label='PAN' helpText='Ten characters, as printed on your card.' required>
        <InputPanCard />
      </FormField>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/input-pan-card-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  InputPanCardValidation: {
    name: 'InputPanCardValidation',
    description: 'PAN input with validation',
    type: 'registry:example',
    component: InputPanCardValidation,
    code: `'use client';

import { useState } from 'react';

import { FormField } from '@/components/ui/form-field';
import { InputPanCard, isValidPan } from '@/components/ui/input-pan-card';

export default function Component() {
  const [pan, setPan] = useState('ABCDE12345');
  const invalid = pan.length === 10 && !isValidPan(pan);

  return (
    <div className='w-full max-w-[360px]'>
      <FormField
        label='PAN'
        status={invalid ? 'error' : 'default'}
        helpText={
          invalid
            ? 'A PAN is five letters, four digits and a letter.'
            : 'Ten characters, as printed on your card.'
        }
        required
      >
        <InputPanCard value={pan} onValueChange={setPan} />
      </FormField>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/input-pan-card-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  InputOTPDefault: {
    name: 'InputOTPDefault',
    description: 'OTP input with a resend timer',
    type: 'registry:example',
    component: InputOTPDefault,
    code: `import { InputOTP, InputOTPResend } from '@/components/ui/input-otp';

export default function Component() {
  return (
    <InputOTP
      label='Enter OTP'
      helpText="Didn't receive OTP?"
      action={<InputOTPResend seconds={17} />}
    />
  );
}`,
    files: [
      { path: 'components/examples/input-otp-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  InputOTPLength: {
    name: 'InputOTPLength',
    description: 'Four-digit code',
    type: 'registry:example',
    component: InputOTPLength,
    code: `import { InputOTP } from '@/components/ui/input-otp';

export default function Component() {
  return <InputOTP label='Enter 4-digit PIN' length={4} defaultValue='12' autoComplete='off' />;
}`,
    files: [
      { path: 'components/examples/input-otp-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  InputOTPVerify: {
    name: 'InputOTPVerify',
    description: 'OTP input that checks the code when it is full',
    type: 'registry:example',
    component: InputOTPVerify,
    code: `'use client';

import { useCallback, useState } from 'react';

import { InputOTP, type TInputOTPStatus } from '@/components/ui/input-otp';

export default function Component() {
  const [status, setStatus] = useState<TInputOTPStatus>('default');
  const handleChange = useCallback(() => setStatus('default'), []);
  const handleComplete = useCallback(
    (code: string) => setStatus(code === '123456' ? 'success' : 'error'),
    [],
  );
  const messages = {
    default: 'Try 123456, or any other code.',
    success: 'Verification successful',
    error: 'That code is not right. Try again.',
  };

  return (
    <InputOTP
      label='Enter OTP'
      status={status}
      helpText={messages[status]}
      onValueChange={handleChange}
      onComplete={handleComplete}
    />
  );
}`,
    files: [
      { path: 'components/examples/input-otp-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  InputOTPStates: {
    name: 'InputOTPStates',
    description: 'Success, error and locked OTP inputs',
    type: 'registry:example',
    component: InputOTPStates,
    code: `import { InputOTP, InputOTPCountdown, InputOTPResend } from '@/components/ui/input-otp';

export default function Component() {
  return (
    <div className='flex flex-col items-start gap-8'>
      <InputOTP
        label='Success'
        defaultValue='555555'
        status='success'
        helpText='Verification successful'
      />
      <InputOTP
        label='Error'
        defaultValue='555555'
        status='error'
        helpText='Attempt 2 of 3'
        action={<InputOTPResend seconds={17} />}
      />
      <InputOTP
        label='Locked'
        helpText={<InputOTPCountdown prefix='Locked for' seconds={1723} />}
        locked
      />
    </div>
  );
}`,
    files: [
      { path: 'components/examples/input-otp-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  ComboboxDefault: {
    name: 'ComboboxDefault',
    description: 'Single-choice combobox',
    type: 'registry:example',
    component: ComboboxDefault,
    code: `import { MapPin } from 'lucide-react';

import { Combobox } from '@/components/ui/combobox';
import { Label } from '@/components/ui/label';

const STATES = [
  { value: 'AP', label: 'Andhra Pradesh' },
  { value: 'AS', label: 'Assam' },
  { value: 'KA', label: 'Karnataka' },
  { value: 'KL', label: 'Kerala' },
  { value: 'MP', label: 'Madhya Pradesh' },
  { value: 'MH', label: 'Maharashtra' },
  { value: 'TN', label: 'Tamil Nadu' },
  { value: 'UP', label: 'Uttar Pradesh' },
];

export default function Component() {
  return (
    <div className='w-full max-w-[360px]'>
      <Label htmlFor='combobox-state' className='mb-2'>
        State
      </Label>
      <Combobox id='combobox-state' options={STATES} icon={<MapPin />} />
    </div>
  );
}`,
    files: [
      { path: 'components/examples/combobox-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  ComboboxMultiple: {
    name: 'ComboboxMultiple',
    description: 'Multiple-choice combobox with chips',
    type: 'registry:example',
    component: ComboboxMultiple,
    code: `import { Combobox } from '@/components/ui/combobox';
import { Label } from '@/components/ui/label';

const LANGUAGES = [
  { value: 'bn', label: 'Bengali' },
  { value: 'gu', label: 'Gujarati' },
  { value: 'hi', label: 'Hindi' },
  { value: 'kn', label: 'Kannada' },
  { value: 'ml', label: 'Malayalam' },
  { value: 'ta', label: 'Tamil' },
];

export default function Component() {
  return (
    <div className='w-full max-w-[360px]'>
      <Label htmlFor='combobox-languages' className='mb-2'>
        Languages you speak
      </Label>
      <Combobox
        id='combobox-languages'
        type='multiple'
        options={LANGUAGES}
        defaultValue={['hi', 'ta']}
      />
    </div>
  );
}`,
    files: [
      { path: 'components/examples/combobox-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  ComboboxSizes: {
    name: 'ComboboxSizes',
    description: 'Small, medium and large comboboxes',
    type: 'registry:example',
    component: ComboboxSizes,
    code: `import { Combobox } from '@/components/ui/combobox';

const STATES = [
  { value: 'AP', label: 'Andhra Pradesh' },
  { value: 'AS', label: 'Assam' },
  { value: 'KA', label: 'Karnataka' },
  { value: 'KL', label: 'Kerala' },
  { value: 'MP', label: 'Madhya Pradesh' },
  { value: 'MH', label: 'Maharashtra' },
  { value: 'TN', label: 'Tamil Nadu' },
  { value: 'UP', label: 'Uttar Pradesh' },
];

export default function Component() {
  return (
    <div className='flex w-full max-w-[360px] flex-col gap-4'>
      <Combobox size='s' aria-label='Small' placeholder='Small' options={STATES} />
      <Combobox size='m' aria-label='Medium' placeholder='Medium' options={STATES} />
      <Combobox size='l' aria-label='Large' placeholder='Large' options={STATES} />
    </div>
  );
}`,
    files: [
      { path: 'components/examples/combobox-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  ComboboxFilters: {
    name: 'ComboboxFilters',
    description: 'The three filter modes',
    type: 'registry:example',
    component: ComboboxFilters,
    code: `import { Combobox } from '@/components/ui/combobox';
import { Label } from '@/components/ui/label';

const STATES = [
  { value: 'AP', label: 'Andhra Pradesh' },
  { value: 'AS', label: 'Assam' },
  { value: 'KA', label: 'Karnataka' },
  { value: 'KL', label: 'Kerala' },
  { value: 'MP', label: 'Madhya Pradesh' },
  { value: 'MH', label: 'Maharashtra' },
  { value: 'TN', label: 'Tamil Nadu' },
  { value: 'UP', label: 'Uttar Pradesh' },
];

export default function Component() {
  return (
    <div className='flex w-full max-w-[360px] flex-col gap-5'>
      <div>
        <Label htmlFor='combobox-contains' className='mb-2'>
          Contains
        </Label>
        <Combobox id='combobox-contains' filter='contains' options={STATES} />
      </div>
      <div>
        <Label htmlFor='combobox-starts' className='mb-2'>
          Starts with
        </Label>
        <Combobox id='combobox-starts' filter='starts-with' options={STATES} />
      </div>
      <div>
        <Label htmlFor='combobox-term' className='mb-2'>
          A word starts with
        </Label>
        <Combobox id='combobox-term' filter='starts-with-term' options={STATES} />
      </div>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/combobox-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  ComboboxStatuses: {
    name: 'ComboboxStatuses',
    description: 'Default, error, success, warning and disabled comboboxes',
    type: 'registry:example',
    component: ComboboxStatuses,
    code: `import { Combobox } from '@/components/ui/combobox';

const STATES = [
  { value: 'AP', label: 'Andhra Pradesh' },
  { value: 'AS', label: 'Assam' },
  { value: 'KA', label: 'Karnataka' },
  { value: 'KL', label: 'Kerala' },
  { value: 'MP', label: 'Madhya Pradesh' },
  { value: 'MH', label: 'Maharashtra' },
  { value: 'TN', label: 'Tamil Nadu' },
  { value: 'UP', label: 'Uttar Pradesh' },
];

export default function Component() {
  return (
    <div className='flex w-full max-w-[360px] flex-col gap-5'>
      <Combobox
        aria-label='State, default'
        options={STATES}
        helpText='The state on your ration card.'
      />
      <Combobox
        aria-label='State, error'
        options={STATES}
        status='error'
        helpText='Choose a state.'
      />
      <Combobox
        aria-label='State, success'
        options={STATES}
        defaultValue='KL'
        status='success'
        helpText='Matches your address proof.'
      />
      <Combobox
        aria-label='State, warning'
        options={STATES}
        defaultValue='AS'
        status='warning'
        helpText='Different from your address proof.'
      />
      <Combobox aria-label='State, disabled' options={STATES} defaultValue='KA' disabled />
    </div>
  );
}`,
    files: [
      { path: 'components/examples/combobox-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  LinkDefault: {
    name: 'LinkDefault',
    description: 'Link default example',
    type: 'registry:example',
    component: LinkDefault,
    code: `import { Link } from '@/components/ui/link';

export default function Component() {
  return <Link href='#services'>View all services</Link>;
}`,
    files: [{ path: 'components/examples/link-demo.tsx', type: 'registry:example', target: '' }],
  },
  LinkColors: {
    name: 'LinkColors',
    description: 'Link colors example',
    type: 'registry:example',
    component: LinkColors,
    code: `import { Link } from '@/components/ui/link';

export default function Component() {
  return (
    <div className='flex flex-wrap gap-6'>
      <Link href='#primary'>Primary link</Link>
      <Link href='#neutral' color='neutral'>
        Neutral link
      </Link>
    </div>
  );
}`,
    files: [{ path: 'components/examples/link-demo.tsx', type: 'registry:example', target: '' }],
  },
  LinkSizes: {
    name: 'LinkSizes',
    description: 'Link sizes example',
    type: 'registry:example',
    component: LinkSizes,
    code: `import { Link } from '@/components/ui/link';

export default function Component() {
  return (
    <div className='flex flex-wrap items-center gap-6'>
      <Link href='#small' size='s'>
        Small link
      </Link>
      <Link href='#medium' size='m'>
        Medium link
      </Link>
    </div>
  );
}`,
    files: [{ path: 'components/examples/link-demo.tsx', type: 'registry:example', target: '' }],
  },
  LinkWithIcons: {
    name: 'LinkWithIcons',
    description: 'Link with icons example',
    type: 'registry:example',
    component: LinkWithIcons,
    code: `import { ArrowRight, Download } from 'lucide-react';

import { Link } from '@/components/ui/link';

export default function Component() {
  return (
    <div className='flex flex-wrap gap-6'>
      <Link href='#download' prefixIcon={<Download aria-hidden />}>
        Download form
      </Link>
      <Link href='#continue' suffixIcon={<ArrowRight aria-hidden />}>
        Continue
      </Link>
    </div>
  );
}`,
    files: [{ path: 'components/examples/link-demo.tsx', type: 'registry:example', target: '' }],
  },
  LinkExternal: {
    name: 'LinkExternal',
    description: 'Link external example',
    type: 'registry:example',
    component: LinkExternal,
    code: `import { Link } from '@/components/ui/link';

export default function Component() {
  return (
    <Link external href='https://www.india.gov.in'>
      National Portal of India
    </Link>
  );
}`,
    files: [{ path: 'components/examples/link-demo.tsx', type: 'registry:example', target: '' }],
  },
  LinkInText: {
    name: 'LinkInText',
    description: 'Link in text example',
    type: 'registry:example',
    component: LinkInText,
    code: `import { Link } from '@/components/ui/link';
import { Body1 } from '@/components/ui/typography';

export default function Component() {
  return (
    <Body1 className='text-neutral'>
      Read the{' '}
      <Link href='#eligibility' underline='always' className='inline'>
        eligibility rules
      </Link>{' '}
      before you apply.
    </Body1>
  );
}`,
    files: [{ path: 'components/examples/link-demo.tsx', type: 'registry:example', target: '' }],
  },
  LinkDisabled: {
    name: 'LinkDisabled',
    description: 'Link disabled example',
    type: 'registry:example',
    component: LinkDisabled,
    code: `import { Link } from '@/components/ui/link';

export default function Component() {
  return (
    <Link disabled href='#results'>
      Results (available from 1 March)
    </Link>
  );
}`,
    files: [{ path: 'components/examples/link-demo.tsx', type: 'registry:example', target: '' }],
  },
  LinkAsChild: {
    name: 'LinkAsChild',
    description: 'Link as child example',
    type: 'registry:example',
    component: LinkAsChild,
    code: `import NextLink from 'next/link';

import { Link } from '@/components/ui/link';

export default function Component() {
  return (
    <Link asChild>
      <NextLink href='/docs'>Documentation</NextLink>
    </Link>
  );
}`,
    files: [{ path: 'components/examples/link-demo.tsx', type: 'registry:example', target: '' }],
  },
  ImageDefault: {
    name: 'ImageDefault',
    description: 'Image default example',
    type: 'registry:example',
    component: ImageDefault,
    code: `import { Image } from '@/components/ui/image';

const PHOTO = 'https://picsum.photos/seed/indiacn/1200/800';

export default function Component() {
  return (
    <div className='w-full max-w-sm'>
      <Image src={PHOTO} alt='Sample landscape' ratio='4:3' />
    </div>
  );
}`,
    files: [{ path: 'components/examples/image-demo.tsx', type: 'registry:example', target: '' }],
  },
  ImageRounded: {
    name: 'ImageRounded',
    description: 'Image rounded example',
    type: 'registry:example',
    component: ImageRounded,
    code: `import { Image } from '@/components/ui/image';

const PHOTO = 'https://picsum.photos/seed/indiacn/1200/800';

export default function Component() {
  return (
    <div className='w-full max-w-sm'>
      <Image src={PHOTO} alt='Sample landscape' ratio='4:3' shape='rounded' />
    </div>
  );
}`,
    files: [{ path: 'components/examples/image-demo.tsx', type: 'registry:example', target: '' }],
  },
  ImageRatios: {
    name: 'ImageRatios',
    description: 'Image ratios example',
    type: 'registry:example',
    component: ImageRatios,
    code: `import { Image } from '@/components/ui/image';

const PHOTO = 'https://picsum.photos/seed/indiacn/1200/800';

export default function Component() {
  return (
    <div className='grid w-full items-start gap-4 sm:grid-cols-2'>
      <Image src={PHOTO} alt='Sample landscape, 1:1' ratio='1:1' />
      <Image src={PHOTO} alt='Sample landscape, 4:3' ratio='4:3' />
      <Image src={PHOTO} alt='Sample landscape, 3:1' ratio='3:1' />
      <Image src={PHOTO} alt='Sample landscape, 5:2' ratio='5:2' />
    </div>
  );
}`,
    files: [{ path: 'components/examples/image-demo.tsx', type: 'registry:example', target: '' }],
  },
  ImageOverlayBottom: {
    name: 'ImageOverlayBottom',
    description: 'Image overlay bottom example',
    type: 'registry:example',
    component: ImageOverlayBottom,
    code: `import { Info } from 'lucide-react';

import {
  Image,
  ImageFrame,
  ImageOverlay,
  ImageOverlayDescription,
  ImageOverlayTitle,
} from '@/components/ui/image';

const PHOTO = 'https://picsum.photos/seed/indiacn/1200/800';

export default function Component() {
  return (
    <div className='w-full max-w-sm'>
      <ImageFrame ratio='4:3' shape='rounded'>
        <Image src={PHOTO} alt='Sample landscape' />
        <ImageOverlay icon={<Info aria-hidden />}>
          <ImageOverlayTitle>Heritage sites</ImageOverlayTitle>
          <ImageOverlayDescription>Plan a visit and book entry online.</ImageOverlayDescription>
        </ImageOverlay>
      </ImageFrame>
    </div>
  );
}`,
    files: [{ path: 'components/examples/image-demo.tsx', type: 'registry:example', target: '' }],
  },
  ImageOverlayTop: {
    name: 'ImageOverlayTop',
    description: 'Image overlay top example',
    type: 'registry:example',
    component: ImageOverlayTop,
    code: `import { Info } from 'lucide-react';

import {
  Image,
  ImageFrame,
  ImageOverlay,
  ImageOverlayDescription,
  ImageOverlayTitle,
} from '@/components/ui/image';

const PHOTO = 'https://picsum.photos/seed/indiacn/1200/800';

export default function Component() {
  return (
    <div className='w-full max-w-sm'>
      <ImageFrame ratio='4:3'>
        <Image src={PHOTO} alt='Sample landscape' />
        <ImageOverlay position='top' icon={<Info aria-hidden />}>
          <ImageOverlayTitle>Heritage sites</ImageOverlayTitle>
          <ImageOverlayDescription>Plan a visit and book entry online.</ImageOverlayDescription>
        </ImageOverlay>
      </ImageFrame>
    </div>
  );
}`,
    files: [{ path: 'components/examples/image-demo.tsx', type: 'registry:example', target: '' }],
  },
  ImageOverlayFull: {
    name: 'ImageOverlayFull',
    description: 'Image overlay full example',
    type: 'registry:example',
    component: ImageOverlayFull,
    code: `import { Info } from 'lucide-react';

import {
  Image,
  ImageFrame,
  ImageOverlay,
  ImageOverlayDescription,
  ImageOverlayTitle,
} from '@/components/ui/image';

const PHOTO = 'https://picsum.photos/seed/indiacn/1200/800';

export default function Component() {
  return (
    <div className='w-full max-w-md'>
      <ImageFrame ratio='5:2' shape='rounded'>
        <Image src={PHOTO} alt='Sample landscape' />
        <ImageOverlay position='full' icon={<Info aria-hidden />}>
          <ImageOverlayTitle>Heritage sites</ImageOverlayTitle>
          <ImageOverlayDescription size='s'>
            Plan a visit and book entry online.
          </ImageOverlayDescription>
        </ImageOverlay>
      </ImageFrame>
    </div>
  );
}`,
    files: [{ path: 'components/examples/image-demo.tsx', type: 'registry:example', target: '' }],
  },
  SocialLinkDefault: {
    name: 'SocialLinkDefault',
    description: 'Social link default example',
    type: 'registry:example',
    component: SocialLinkDefault,
    code: `import { SocialLink, SocialLinkList } from '@/components/ui/social-link';

const PROFILES = [
  { platform: 'facebook', href: 'https://www.facebook.com' },
  { platform: 'x', href: 'https://x.com' },
  { platform: 'instagram', href: 'https://www.instagram.com' },
  { platform: 'youtube', href: 'https://www.youtube.com' },
  { platform: 'linkedin', href: 'https://www.linkedin.com' },
  { platform: 'github', href: 'https://github.com' },
  { platform: 'whatsapp', href: 'https://www.whatsapp.com' },
] as const;

export default function Component() {
  return (
    <SocialLinkList aria-label='Follow us'>
      {PROFILES.map(profile => (
        <SocialLink key={profile.platform} {...profile} />
      ))}
    </SocialLinkList>
  );
}`,
    files: [
      { path: 'components/examples/social-link-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  SocialLinkBrand: {
    name: 'SocialLinkBrand',
    description: 'Social link brand example',
    type: 'registry:example',
    component: SocialLinkBrand,
    code: `import { SocialLink, SocialLinkList } from '@/components/ui/social-link';

const PROFILES = [
  { platform: 'facebook', href: 'https://www.facebook.com' },
  { platform: 'x', href: 'https://x.com' },
  { platform: 'instagram', href: 'https://www.instagram.com' },
  { platform: 'youtube', href: 'https://www.youtube.com' },
  { platform: 'linkedin', href: 'https://www.linkedin.com' },
  { platform: 'github', href: 'https://github.com' },
  { platform: 'whatsapp', href: 'https://www.whatsapp.com' },
] as const;

export default function Component() {
  return (
    <SocialLinkList aria-label='Follow us'>
      {PROFILES.map(profile => (
        <SocialLink key={profile.platform} color='brand' {...profile} />
      ))}
    </SocialLinkList>
  );
}`,
    files: [
      { path: 'components/examples/social-link-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  SocialLinkVariants: {
    name: 'SocialLinkVariants',
    description: 'Social link variants example',
    type: 'registry:example',
    component: SocialLinkVariants,
    code: `import { SocialLink, SocialLinkList } from '@/components/ui/social-link';

const PROFILES = [
  { platform: 'facebook', href: 'https://www.facebook.com' },
  { platform: 'x', href: 'https://x.com' },
  { platform: 'instagram', href: 'https://www.instagram.com' },
  { platform: 'youtube', href: 'https://www.youtube.com' },
  { platform: 'linkedin', href: 'https://www.linkedin.com' },
  { platform: 'github', href: 'https://github.com' },
  { platform: 'whatsapp', href: 'https://www.whatsapp.com' },
] as const;

const VARIANTS = ['filled', 'outline', 'tonal'] as const;

export default function Component() {
  return (
    <div className='flex flex-col gap-4'>
      {VARIANTS.map(variant => (
        <SocialLinkList key={variant} aria-label={\`Follow us, \${variant}\`}>
          {PROFILES.map(profile => (
            <SocialLink key={profile.platform} variant={variant} color='brand' {...profile} />
          ))}
        </SocialLinkList>
      ))}
    </div>
  );
}`,
    files: [
      { path: 'components/examples/social-link-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  SocialLinkSizes: {
    name: 'SocialLinkSizes',
    description: 'Social link sizes example',
    type: 'registry:example',
    component: SocialLinkSizes,
    code: `import { SocialLink } from '@/components/ui/social-link';

export default function Component() {
  return (
    <div className='flex items-center gap-3'>
      <SocialLink platform='youtube' href='https://www.youtube.com' variant='outline' size='s' />
      <SocialLink platform='youtube' href='https://www.youtube.com' variant='outline' size='m' />
      <SocialLink platform='youtube' href='https://www.youtube.com' variant='outline' size='l' />
      <SocialLink
        platform='youtube'
        href='https://www.youtube.com'
        variant='outline'
        shape='square'
      />
    </div>
  );
}`,
    files: [
      { path: 'components/examples/social-link-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  SocialLinkInverse: {
    name: 'SocialLinkInverse',
    description: 'Social link inverse example',
    type: 'registry:example',
    component: SocialLinkInverse,
    code: `import { SocialLink, SocialLinkList } from '@/components/ui/social-link';

const PROFILES = [
  { platform: 'facebook', href: 'https://www.facebook.com' },
  { platform: 'x', href: 'https://x.com' },
  { platform: 'instagram', href: 'https://www.instagram.com' },
  { platform: 'youtube', href: 'https://www.youtube.com' },
  { platform: 'linkedin', href: 'https://www.linkedin.com' },
  { platform: 'github', href: 'https://github.com' },
  { platform: 'whatsapp', href: 'https://www.whatsapp.com' },
] as const;

export default function Component() {
  return (
    <div className='bg-inverse rounded-md p-4'>
      <SocialLinkList aria-label='Follow us'>
        {PROFILES.map(profile => (
          <SocialLink key={profile.platform} color='inverse' {...profile} />
        ))}
      </SocialLinkList>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/social-link-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  DraftStatusDefault: {
    name: 'DraftStatusDefault',
    description: 'Draft status default example',
    type: 'registry:example',
    component: DraftStatusDefault,
    code: `'use client';

import { DraftStatus } from '@/components/ui/draft-status';

export default function Component() {
  return <DraftStatus className='w-full' status='saved' time='3:14 PM' />;
}`,
    files: [
      { path: 'components/examples/draft-status-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  DraftStatusTypes: {
    name: 'DraftStatusTypes',
    description: 'Draft status types example',
    type: 'registry:example',
    component: DraftStatusTypes,
    code: `'use client';

import { DraftStatus } from '@/components/ui/draft-status';

export default function Component() {
  return (
    <div className='flex w-full flex-col gap-4'>
      <DraftStatus status='saving' />
      <DraftStatus status='saved' time='3:14 PM' />
      <DraftStatus status='success' time='3:14 PM' />
      <DraftStatus status='error' />
    </div>
  );
}`,
    files: [
      { path: 'components/examples/draft-status-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  DraftStatusLive: {
    name: 'DraftStatusLive',
    description: 'Draft status live example',
    type: 'registry:example',
    component: DraftStatusLive,
    code: `'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { DraftStatus } from '@/components/ui/draft-status';

const SAVE_MS = 1500;

export default function Component() {
  const [status, setStatus] = useState<'saving' | 'saved'>('saved');

  const handleSave = () => {
    setStatus('saving');
    setTimeout(() => setStatus('saved'), SAVE_MS);
  };

  return (
    <div className='flex w-full flex-col items-start gap-4'>
      <DraftStatus className='w-full' status={status} time='3:14 PM' />
      <Button size='s' variant='outline' onClick={handleSave}>
        Save draft
      </Button>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/draft-status-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  DraftStatusBanner: {
    name: 'DraftStatusBanner',
    description: 'Draft status banner example',
    type: 'registry:example',
    component: DraftStatusBanner,
    code: `'use client';

import { Button } from '@/components/ui/button';
import { DraftBanner } from '@/components/ui/draft-status';
import { Tag } from '@/components/ui/tag';

export default function Component() {
  return (
    <DraftBanner
      className='w-full'
      title='Resume your application'
      description='Income certificate. Last saved today at 3:14 PM.'
      tag={
        <Tag color='warning' size='s'>
          Expires in 5 days
        </Tag>
      }
      actions={
        <>
          <Button variant='text' color='danger'>
            Discard
          </Button>
          <Button>Resume</Button>
        </>
      }
    />
  );
}`,
    files: [
      { path: 'components/examples/draft-status-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  DraftStatusExpired: {
    name: 'DraftStatusExpired',
    description: 'Draft status expired example',
    type: 'registry:example',
    component: DraftStatusExpired,
    code: `'use client';

import { Button } from '@/components/ui/button';
import { DraftBanner } from '@/components/ui/draft-status';

export default function Component() {
  return (
    <DraftBanner
      className='w-full'
      tone='error'
      title='Your draft has expired'
      description='Drafts are kept for 30 days. Start a new application to continue.'
      actions={<Button>Start again</Button>}
    />
  );
}`,
    files: [
      { path: 'components/examples/draft-status-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  SlaProgressDefault: {
    name: 'SlaProgressDefault',
    description: 'Sla progress default example',
    type: 'registry:example',
    component: SlaProgressDefault,
    code: `import { SlaLinear } from '@/components/ui/sla-progress';

export default function Component() {
  return (
    <SlaLinear
      className='max-w-md'
      title='Document verification'
      value={62}
      hint='8 days left'
      shape='rounded'
    />
  );
}`,
    files: [
      { path: 'components/examples/sla-progress-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  SlaProgressCircle: {
    name: 'SlaProgressCircle',
    description: 'Sla progress circle example',
    type: 'registry:example',
    component: SlaProgressCircle,
    code: `import { SlaCircle } from '@/components/ui/sla-progress';
import { Tag } from '@/components/ui/tag';

export default function Component() {
  return (
    <div className='flex flex-wrap items-start gap-10'>
      <SlaCircle
        value={62}
        metric={8}
        label='Verification'
        description='On track'
        tag={<Tag size='s'>In progress</Tag>}
      />
      <SlaCircle
        value={72}
        metric={3}
        status='warning'
        label='Field visit'
        description='Due soon'
        tag={
          <Tag size='s' color='warning'>
            Due soon
          </Tag>
        }
      />
      <SlaCircle
        value={96}
        metric={1}
        metricLabel='day left'
        status='error'
        label='Approval'
        description='About to miss the limit'
        tag={
          <Tag size='s' color='error'>
            At risk
          </Tag>
        }
      />
      <SlaCircle
        value={100}
        metric={0}
        status='success'
        label='Certificate'
        description='Issued on time'
        tag={
          <Tag size='s' color='success'>
            Completed
          </Tag>
        }
      />
    </div>
  );
}`,
    files: [
      { path: 'components/examples/sla-progress-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  SlaProgressLinear: {
    name: 'SlaProgressLinear',
    description: 'Sla progress linear example',
    type: 'registry:example',
    component: SlaProgressLinear,
    code: `import { FileCheck } from 'lucide-react';

import { SlaLinear } from '@/components/ui/sla-progress';

export default function Component() {
  return (
    <div className='flex w-full max-w-md flex-col gap-6'>
      <SlaLinear title='Document verification' value={40} hint='8 days left' />
      <SlaLinear title='Field visit' value={72} hint='3 days left' status='warning' />
      <SlaLinear title='Approval' value={96} hint='1 day left' status='error' />
      <SlaLinear
        title='Certificate'
        value={100}
        hint='Issued'
        status='success'
        icon={<FileCheck />}
      />
      <SlaLinear title='Site review' value={50} hint='5 days left' status='info' />
      <SlaLinear title='Dispatch' value={0} hint='Not started' status='disabled' />
    </div>
  );
}`,
    files: [
      { path: 'components/examples/sla-progress-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  SlaProgressAction: {
    name: 'SlaProgressAction',
    description: 'Sla progress action example',
    type: 'registry:example',
    component: SlaProgressAction,
    code: `import { Link } from '@/components/ui/link';
import { SlaLinear } from '@/components/ui/sla-progress';

export default function Component() {
  return (
    <SlaLinear
      className='max-w-md'
      title='Approval'
      value={96}
      hint='1 day left'
      status='error'
      shape='rounded'
      action={
        <Link href='#escalate' size='s'>
          Escalate
        </Link>
      }
    />
  );
}`,
    files: [
      { path: 'components/examples/sla-progress-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  SlaProgressBadges: {
    name: 'SlaProgressBadges',
    description: 'Sla progress badges example',
    type: 'registry:example',
    component: SlaProgressBadges,
    code: `import { SlaBadge } from '@/components/ui/sla-progress';

const BADGES = [
  { status: 'default', statusLabel: 'On track' },
  { status: 'warning', statusLabel: 'Due today' },
  { status: 'error', statusLabel: 'Overdue' },
  { status: 'success', statusLabel: 'Completed' },
  { status: 'info', statusLabel: 'Under review' },
  { status: 'disabled', statusLabel: 'Not started' },
] as const;

export default function Component() {
  return (
    <div className='flex flex-wrap gap-3'>
      {BADGES.map(badge => (
        <SlaBadge key={badge.status} label='SLA' {...badge} />
      ))}
    </div>
  );
}`,
    files: [
      { path: 'components/examples/sla-progress-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  SlaProgressPill: {
    name: 'SlaProgressPill',
    description: 'Sla progress pill example',
    type: 'registry:example',
    component: SlaProgressPill,
    code: `import { SlaBadge } from '@/components/ui/sla-progress';

const BADGES = [
  { status: 'default', statusLabel: 'On track' },
  { status: 'warning', statusLabel: 'Due today' },
  { status: 'error', statusLabel: 'Overdue' },
  { status: 'success', statusLabel: 'Completed' },
  { status: 'info', statusLabel: 'Under review' },
  { status: 'disabled', statusLabel: 'Not started' },
] as const;

export default function Component() {
  return (
    <div className='flex flex-wrap gap-3'>
      {BADGES.map(badge => (
        <SlaBadge key={badge.status} shape='pill' label='SLA' {...badge} />
      ))}
    </div>
  );
}`,
    files: [
      { path: 'components/examples/sla-progress-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  FileUploadDefault: {
    name: 'FileUploadDefault',
    description: 'File upload default example',
    type: 'registry:example',
    component: FileUploadDefault,
    code: `'use client';

import { useState } from 'react';

import { FileUpload, formatFileSize } from '@/components/ui/file-upload';
import { Label } from '@/components/ui/label';

import type { IUploadFile } from '@/components/ui/file-upload';

export default function Component() {
  const [files, setFiles] = useState<IUploadFile[]>([]);

  const handleAdded = (added: File[]) => {
    // Send each file here, and update its status and progress as it uploads.
    setFiles(current => [
      ...current,
      ...added.map(file => ({
        id: crypto.randomUUID(),
        name: file.name,
        status: 'uploaded' as const,
        description: formatFileSize(file.size),
      })),
    ]);
  };

  const handleRemove = (file: IUploadFile) => {
    setFiles(current => current.filter(item => item.id !== file.id));
  };

  return (
    <div className='flex w-full max-w-md flex-col gap-2'>
      <Label htmlFor='income-certificate'>Income certificate</Label>
      <FileUpload
        multiple
        id='income-certificate'
        accept='.pdf,.jpg,.jpeg,.png'
        maxSizeMB={5}
        hint='File type: PDF, JPG or PNG. Max size: 5 MB'
        files={files}
        onFilesAdded={handleAdded}
        onRemove={handleRemove}
      />
    </div>
  );
}`,
    files: [
      { path: 'components/examples/file-upload-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  FileUploadStates: {
    name: 'FileUploadStates',
    description: 'File upload states example',
    type: 'registry:example',
    component: FileUploadStates,
    code: `'use client';

import { FileUploadItem } from '@/components/ui/file-upload';

export default function Component() {
  const noop = () => undefined;

  return (
    <ul role='list' aria-label='Example files' className='flex w-full max-w-md flex-col gap-3'>
      <FileUploadItem
        file={{
          id: 'a',
          name: 'aadhaar-card.pdf',
          status: 'uploading',
          progress: 45,
          description: '1.2 MB',
        }}
        onRemove={noop}
      />
      <FileUploadItem
        file={{
          id: 'b',
          name: 'income-certificate.pdf',
          status: 'uploaded',
          description: '840 KB',
        }}
        onRemove={noop}
      />
      <FileUploadItem
        file={{
          id: 'c',
          name: 'photo.docx',
          status: 'error',
          description: 'File type not allowed: .docx',
        }}
        onRemove={noop}
        onRetry={noop}
      />
    </ul>
  );
}`,
    files: [
      { path: 'components/examples/file-upload-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  FileUploadScan: {
    name: 'FileUploadScan',
    description: 'File upload scan example',
    type: 'registry:example',
    component: FileUploadScan,
    code: `'use client';

import { useState } from 'react';

import { FileUpload } from '@/components/ui/file-upload';

const SCAN_MS = 2000;

export default function Component() {
  const [scanning, setScanning] = useState(false);

  const handleScan = () => {
    // Open the scanner or camera here.
    setScanning(true);
    setTimeout(() => setScanning(false), SCAN_MS);
  };

  return (
    <FileUpload
      className='max-w-md'
      accept='.pdf,image/*'
      hint='File type: PDF or image. Max size: 5 MB'
      scanning={scanning}
      onScan={handleScan}
    />
  );
}`,
    files: [
      { path: 'components/examples/file-upload-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  FileUploadError: {
    name: 'FileUploadError',
    description: 'File upload error example',
    type: 'registry:example',
    component: FileUploadError,
    code: `'use client';

import { FileUpload } from '@/components/ui/file-upload';

export default function Component() {
  return (
    <FileUpload
      className='max-w-md'
      accept='.pdf'
      error='We could not reach the server. Check your connection and upload again.'
    />
  );
}`,
    files: [
      { path: 'components/examples/file-upload-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  FileUploadDisabled: {
    name: 'FileUploadDisabled',
    description: 'File upload disabled example',
    type: 'registry:example',
    component: FileUploadDisabled,
    code: `'use client';

import { FileUpload } from '@/components/ui/file-upload';

export default function Component() {
  return <FileUpload disabled className='max-w-md' hint='Fill in your details first' />;
}`,
    files: [
      { path: 'components/examples/file-upload-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  JourneyTimelineDefault: {
    name: 'JourneyTimelineDefault',
    description: 'Journey timeline default example',
    type: 'registry:example',
    component: JourneyTimelineDefault,
    code: `import {
  JourneyTimeline,
  JourneyTimelineCard,
  JourneyTimelineDate,
  JourneyTimelineDescription,
  JourneyTimelineItem,
  JourneyTimelineNote,
  JourneyTimelineTitle,
} from '@/components/ui/journey-timeline';
import { Tag } from '@/components/ui/tag';

export default function Component() {
  return (
    <JourneyTimeline aria-label='Income certificate application' className='w-full max-w-lg'>
      <JourneyTimelineItem status='completed'>
        <JourneyTimelineCard
          header={<JourneyTimelineDate>1 Apr 2026</JourneyTimelineDate>}
          action={<Tag color='success'>Done</Tag>}
        >
          <JourneyTimelineTitle>Application submitted</JourneyTimelineTitle>
        </JourneyTimelineCard>
      </JourneyTimelineItem>
      <JourneyTimelineItem status='active'>
        <JourneyTimelineCard
          header={<JourneyTimelineDate>10 Apr 2026</JourneyTimelineDate>}
          action={<Tag variant='filled'>In review</Tag>}
        >
          <JourneyTimelineTitle>Document verification</JourneyTimelineTitle>
          <JourneyTimelineDescription>
            An officer is checking your ID and address proof.
          </JourneyTimelineDescription>
          <JourneyTimelineNote>2 days remaining</JourneyTimelineNote>
        </JourneyTimelineCard>
      </JourneyTimelineItem>
      <JourneyTimelineItem>
        <JourneyTimelineCard
          header={<JourneyTimelineDate>Expected 18 Apr 2026</JourneyTimelineDate>}
          action={<Tag color='neutral'>Upcoming</Tag>}
        >
          <JourneyTimelineTitle>Certificate issued</JourneyTimelineTitle>
        </JourneyTimelineCard>
      </JourneyTimelineItem>
    </JourneyTimeline>
  );
}`,
    files: [
      {
        path: 'components/examples/journey-timeline-demo.tsx',
        type: 'registry:example',
        target: '',
      },
    ],
  },
  JourneyTimelineHorizontal: {
    name: 'JourneyTimelineHorizontal',
    description: 'Journey timeline horizontal example',
    type: 'registry:example',
    component: JourneyTimelineHorizontal,
    code: `import { FileText } from 'lucide-react';

import {
  JourneyTimeline,
  JourneyTimelineCard,
  JourneyTimelineContainer,
  JourneyTimelineDate,
  JourneyTimelineDescription,
  JourneyTimelineHeader,
  JourneyTimelineItem,
  JourneyTimelineTitle,
} from '@/components/ui/journey-timeline';
import { Tag } from '@/components/ui/tag';

export default function Component() {
  return (
    <JourneyTimelineContainer className='w-full max-w-lg'>
      <JourneyTimelineHeader>
        <div>
          <JourneyTimelineTitle>Income certificate</JourneyTimelineTitle>
          <JourneyTimelineDescription>Step 2 of 4</JourneyTimelineDescription>
        </div>
        <FileText aria-hidden='true' />
      </JourneyTimelineHeader>
      <JourneyTimeline orientation='horizontal' aria-label='Application progress'>
        <JourneyTimelineItem status='completed' label='Submitted' />
        <JourneyTimelineItem status='active' label='Verification' />
        <JourneyTimelineItem label='Approval' />
        <JourneyTimelineItem label='Issued' />
      </JourneyTimeline>
      <JourneyTimelineCard
        header={<JourneyTimelineDate>10 Apr 2026</JourneyTimelineDate>}
        action={<Tag color='neutral'>In review</Tag>}
      >
        <JourneyTimelineTitle>Document verification</JourneyTimelineTitle>
      </JourneyTimelineCard>
    </JourneyTimelineContainer>
  );
}`,
    files: [
      {
        path: 'components/examples/journey-timeline-demo.tsx',
        type: 'registry:example',
        target: '',
      },
    ],
  },
  StatusPipelineDefault: {
    name: 'StatusPipelineDefault',
    description: 'Status pipeline default example',
    type: 'registry:example',
    component: StatusPipelineDefault,
    code: `import { StatusPipeline, StatusPipelineStep } from '@/components/ui/status-pipeline';

export default function Component() {
  return (
    <StatusPipeline aria-label='Application status'>
      <StatusPipelineStep status='completed' label='Submitted' description='30 Mar' />
      <StatusPipelineStep status='active' label='Verification' description='In progress' />
      <StatusPipelineStep label='Inspection' description='Est. 10 Apr' />
      <StatusPipelineStep label='Issued' description='Est. 20 Apr' />
    </StatusPipeline>
  );
}`,
    files: [
      {
        path: 'components/examples/status-pipeline-demo.tsx',
        type: 'registry:example',
        target: '',
      },
    ],
  },
  StatusPipelineLabelPositions: {
    name: 'StatusPipelineLabelPositions',
    description: 'Status pipeline label positions example',
    type: 'registry:example',
    component: StatusPipelineLabelPositions,
    code: `import { StatusPipeline, StatusPipelineStep } from '@/components/ui/status-pipeline';

export default function Component() {
  return (
    <div className='flex w-full flex-col gap-6'>
      {(['center', 'start'] as const).map(position => (
        <StatusPipeline
          key={position}
          labelPosition={position}
          aria-label={\`Application status, labels at \${position}\`}
        >
          <StatusPipelineStep status='completed' label='Submitted' description='30 Mar' />
          <StatusPipelineStep status='active' label='Verification' description='In progress' />
          <StatusPipelineStep label='Decision' description='Est. 18 Apr' />
          <StatusPipelineStep status='error' label='Fee payment' description='Overdue' />
        </StatusPipeline>
      ))}
    </div>
  );
}`,
    files: [
      {
        path: 'components/examples/status-pipeline-demo.tsx',
        type: 'registry:example',
        target: '',
      },
    ],
  },
  StatusPipelineSmall: {
    name: 'StatusPipelineSmall',
    description: 'Status pipeline small example',
    type: 'registry:example',
    component: StatusPipelineSmall,
    code: `import { StatusPipeline, StatusPipelineStep } from '@/components/ui/status-pipeline';

export default function Component() {
  return (
    <StatusPipeline size='s' aria-label='Application status'>
      <StatusPipelineStep hideLabel status='completed' label='Submitted' />
      <StatusPipelineStep hideLabel status='completed' label='Verification' />
      <StatusPipelineStep hideLabel status='active' label='Inspection' />
      <StatusPipelineStep hideLabel label='Decision' />
      <StatusPipelineStep hideLabel label='Issued' />
    </StatusPipeline>
  );
}`,
    files: [
      {
        path: 'components/examples/status-pipeline-demo.tsx',
        type: 'registry:example',
        target: '',
      },
    ],
  },
  StatusPipelineVertical: {
    name: 'StatusPipelineVertical',
    description: 'Status pipeline vertical example',
    type: 'registry:example',
    component: StatusPipelineVertical,
    code: `import { StatusPipeline, StatusPipelineStep } from '@/components/ui/status-pipeline';

export default function Component() {
  return (
    <div className='flex flex-wrap gap-16'>
      {(['m', 's'] as const).map(size => (
        <StatusPipeline
          key={size}
          orientation='vertical'
          size={size}
          className='w-56'
          aria-label={\`Application status, size \${size}\`}
        >
          <StatusPipelineStep status='completed' label='Submitted' description='30 Mar' />
          <StatusPipelineStep status='active' label='Verification' description='In progress' />
          <StatusPipelineStep label='Inspection' description='Est. 10 Apr' />
          <StatusPipelineStep label='Issued' description='Est. 20 Apr' />
        </StatusPipeline>
      ))}
    </div>
  );
}`,
    files: [
      {
        path: 'components/examples/status-pipeline-demo.tsx',
        type: 'registry:example',
        target: '',
      },
    ],
  },
  ResultListApplication: {
    name: 'ResultListApplication',
    description: 'Result list application example',
    type: 'registry:example',
    component: ResultListApplication,
    code: `import { FileText } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  ResultList,
  ResultListActions,
  ResultListDepartment,
  ResultListDetail,
  ResultListDetails,
  ResultListHeader,
  ResultListIcon,
  ResultListId,
  ResultListInfo,
  ResultListItem,
  ResultListMeta,
  ResultListMetaItem,
  ResultListRow,
  ResultListTitle,
  ResultListToggle,
} from '@/components/ui/result-list';
import { Tag } from '@/components/ui/tag';

function DemoDetails() {
  return (
    <ResultListDetails>
      <ResultListDetail label='Submitted date'>1 Apr 2026</ResultListDetail>
      <ResultListDetail label='Assigned officer'>Rahul Sharma</ResultListDetail>
      <ResultListDetail label='Next step'>Verification</ResultListDetail>
      <ResultListDetail fullWidth label='Documents'>
        ID proof, address proof
      </ResultListDetail>
    </ResultListDetails>
  );
}

export default function Component() {
  return (
    <ResultList aria-label='Applications'>
      <ResultListItem defaultOpen>
        <ResultListHeader>
          <ResultListIcon>
            <FileText />
          </ResultListIcon>
          <ResultListInfo>
            <ResultListRow>
              <ResultListId>INC-2026-MH-04127</ResultListId>
              <ResultListDepartment>Revenue Department</ResultListDepartment>
            </ResultListRow>
            <ResultListTitle>Income certificate</ResultListTitle>
          </ResultListInfo>
          <ResultListMeta>
            <Tag color='warning'>8 days left</Tag>
            <ResultListMetaItem>Last updated: 10 Apr 2026</ResultListMetaItem>
          </ResultListMeta>
          <ResultListActions>
            <Button size='s' variant='outline' color='neutral'>
              Track
            </Button>
            <ResultListToggle />
          </ResultListActions>
        </ResultListHeader>
        <DemoDetails />
      </ResultListItem>
      <ResultListItem>
        <ResultListHeader>
          <ResultListIcon>
            <FileText />
          </ResultListIcon>
          <ResultListInfo>
            <ResultListRow>
              <ResultListId>DOM-2026-MH-00981</ResultListId>
              <ResultListDepartment>Revenue Department</ResultListDepartment>
            </ResultListRow>
            <ResultListTitle>Domicile certificate</ResultListTitle>
          </ResultListInfo>
          <ResultListMeta>
            <Tag color='success'>Approved</Tag>
            <ResultListMetaItem>Last updated: 2 Apr 2026</ResultListMetaItem>
          </ResultListMeta>
          <ResultListActions>
            <Button size='s' variant='outline' color='neutral'>
              Track
            </Button>
            <ResultListToggle />
          </ResultListActions>
        </ResultListHeader>
        <DemoDetails />
      </ResultListItem>
    </ResultList>
  );
}`,
    files: [
      { path: 'components/examples/result-list-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  ResultListDocuments: {
    name: 'ResultListDocuments',
    description: 'Result list documents example',
    type: 'registry:example',
    component: ResultListDocuments,
    code: `import { Check, Download, FileText } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  ResultList,
  ResultListActions,
  ResultListDepartment,
  ResultListDetail,
  ResultListDetails,
  ResultListHeader,
  ResultListIcon,
  ResultListInfo,
  ResultListItem,
  ResultListMeta,
  ResultListMetaItem,
  ResultListRow,
  ResultListTitle,
  ResultListToggle,
} from '@/components/ui/result-list';
import { Tag } from '@/components/ui/tag';

function DemoDetails() {
  return (
    <ResultListDetails>
      <ResultListDetail label='Submitted date'>1 Apr 2026</ResultListDetail>
      <ResultListDetail label='Assigned officer'>Rahul Sharma</ResultListDetail>
      <ResultListDetail label='Next step'>Verification</ResultListDetail>
      <ResultListDetail fullWidth label='Documents'>
        ID proof, address proof
      </ResultListDetail>
    </ResultListDetails>
  );
}

export default function Component() {
  return (
    <ResultList aria-label='Documents'>
      <ResultListItem>
        <ResultListHeader>
          <ResultListIcon color='warning'>
            <FileText />
          </ResultListIcon>
          <ResultListInfo>
            <ResultListRow>
              <ResultListTitle>Income certificate</ResultListTitle>
              <Tag variant='filled' color='success'>
                <Check aria-hidden='true' />
                Issued
              </Tag>
            </ResultListRow>
            <ResultListDepartment>Revenue Department</ResultListDepartment>
          </ResultListInfo>
          <ResultListMeta>
            <ResultListMetaItem>Issued: 5 Mar 2026</ResultListMetaItem>
            <ResultListMetaItem>Valid till: 5 Mar 2027</ResultListMetaItem>
          </ResultListMeta>
          <ResultListActions>
            <Button
              size='s'
              variant='outline'
              color='neutral'
              prefixIcon={<Download aria-hidden='true' />}
            >
              Download
            </Button>
            <ResultListToggle />
          </ResultListActions>
        </ResultListHeader>
        <DemoDetails />
      </ResultListItem>
    </ResultList>
  );
}`,
    files: [
      { path: 'components/examples/result-list-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  ResultListService: {
    name: 'ResultListService',
    description: 'Result list service example',
    type: 'registry:example',
    component: ResultListService,
    code: `import { Clock, Landmark } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  ResultList,
  ResultListActions,
  ResultListDepartment,
  ResultListDetail,
  ResultListDetails,
  ResultListHeader,
  ResultListIcon,
  ResultListInfo,
  ResultListItem,
  ResultListMeta,
  ResultListMetaItem,
  ResultListTitle,
  ResultListToggle,
} from '@/components/ui/result-list';
import { Tag } from '@/components/ui/tag';

function DemoDetails() {
  return (
    <ResultListDetails>
      <ResultListDetail label='Submitted date'>1 Apr 2026</ResultListDetail>
      <ResultListDetail label='Assigned officer'>Rahul Sharma</ResultListDetail>
      <ResultListDetail label='Next step'>Verification</ResultListDetail>
      <ResultListDetail fullWidth label='Documents'>
        ID proof, address proof
      </ResultListDetail>
    </ResultListDetails>
  );
}

export default function Component() {
  return (
    <ResultList aria-label='Services'>
      <ResultListItem>
        <ResultListHeader>
          <ResultListIcon color='soft'>
            <Landmark />
          </ResultListIcon>
          <ResultListInfo>
            <ResultListTitle>Income certificate</ResultListTitle>
            <ResultListDepartment>Revenue Department</ResultListDepartment>
          </ResultListInfo>
          <ResultListMeta layout='inline'>
            <Tag color='neutral'>Paid</Tag>
            <ResultListMetaItem>₹120</ResultListMetaItem>
            <ResultListMetaItem>
              <Clock aria-hidden='true' />
              20 mins
            </ResultListMetaItem>
          </ResultListMeta>
          <ResultListActions>
            <Button size='s' variant='outline' color='neutral'>
              Apply
            </Button>
            <ResultListToggle />
          </ResultListActions>
        </ResultListHeader>
        <DemoDetails />
      </ResultListItem>
    </ResultList>
  );
}`,
    files: [
      { path: 'components/examples/result-list-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  ResultListGrievance: {
    name: 'ResultListGrievance',
    description: 'Result list grievance example',
    type: 'registry:example',
    component: ResultListGrievance,
    code: `import { MessageSquareWarning } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  ResultList,
  ResultListActions,
  ResultListDetail,
  ResultListDetails,
  ResultListHeader,
  ResultListIcon,
  ResultListId,
  ResultListInfo,
  ResultListItem,
  ResultListMeta,
  ResultListRow,
  ResultListTitle,
  ResultListToggle,
} from '@/components/ui/result-list';
import { Tag } from '@/components/ui/tag';

function DemoDetails() {
  return (
    <ResultListDetails>
      <ResultListDetail label='Submitted date'>1 Apr 2026</ResultListDetail>
      <ResultListDetail label='Assigned officer'>Rahul Sharma</ResultListDetail>
      <ResultListDetail label='Next step'>Verification</ResultListDetail>
      <ResultListDetail fullWidth label='Documents'>
        ID proof, address proof
      </ResultListDetail>
    </ResultListDetails>
  );
}

export default function Component() {
  return (
    <ResultList aria-label='Grievances'>
      <ResultListItem>
        <ResultListHeader>
          <ResultListIcon color='soft'>
            <MessageSquareWarning />
          </ResultListIcon>
          <ResultListInfo>
            <ResultListId>GRV-2026-04127</ResultListId>
            <ResultListRow>
              <ResultListTitle>Delay in income certificate</ResultListTitle>
              <Tag variant='filled'>Escalated</Tag>
            </ResultListRow>
          </ResultListInfo>
          <ResultListMeta>
            <Tag color='error'>3 days overdue</Tag>
          </ResultListMeta>
          <ResultListActions>
            <Button size='s' variant='outline' color='neutral'>
              Track
            </Button>
            <ResultListToggle />
          </ResultListActions>
        </ResultListHeader>
        <DemoDetails />
      </ResultListItem>
    </ResultList>
  );
}`,
    files: [
      { path: 'components/examples/result-list-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  ResultListPayment: {
    name: 'ResultListPayment',
    description: 'Result list payment example',
    type: 'registry:example',
    component: ResultListPayment,
    code: `import { Download, IndianRupee } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  ResultList,
  ResultListActions,
  ResultListDetail,
  ResultListDetails,
  ResultListHeader,
  ResultListIcon,
  ResultListId,
  ResultListInfo,
  ResultListItem,
  ResultListMeta,
  ResultListMetaItem,
  ResultListRow,
  ResultListTitle,
  ResultListToggle,
} from '@/components/ui/result-list';
import { Tag } from '@/components/ui/tag';

function DemoDetails() {
  return (
    <ResultListDetails>
      <ResultListDetail label='Submitted date'>1 Apr 2026</ResultListDetail>
      <ResultListDetail label='Assigned officer'>Rahul Sharma</ResultListDetail>
      <ResultListDetail label='Next step'>Verification</ResultListDetail>
      <ResultListDetail fullWidth label='Documents'>
        ID proof, address proof
      </ResultListDetail>
    </ResultListDetails>
  );
}

export default function Component() {
  return (
    <ResultList aria-label='Payments'>
      <ResultListItem>
        <ResultListHeader>
          <ResultListIcon color='soft'>
            <IndianRupee />
          </ResultListIcon>
          <ResultListInfo>
            <ResultListId>TXN2026041200823</ResultListId>
            <ResultListTitle>Income certificate fee</ResultListTitle>
          </ResultListInfo>
          <ResultListMeta>
            <ResultListRow>
              <ResultListMetaItem className='text-neutral text-sm/5'>₹400</ResultListMetaItem>
              <Tag color='success'>Paid</Tag>
            </ResultListRow>
            <ResultListMetaItem>12 Apr 2026</ResultListMetaItem>
          </ResultListMeta>
          <ResultListActions>
            <Button
              size='s'
              variant='outline'
              color='neutral'
              prefixIcon={<Download aria-hidden='true' />}
            >
              Receipt
            </Button>
            <ResultListToggle />
          </ResultListActions>
        </ResultListHeader>
        <DemoDetails />
      </ResultListItem>
    </ResultList>
  );
}`,
    files: [
      { path: 'components/examples/result-list-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  TimeSlotWeeklyDemo: {
    name: 'TimeSlotWeeklyDemo',
    description: 'Time slot weekly demo example',
    type: 'registry:example',
    component: TimeSlotWeeklyDemo,
    code: `'use client';

import { useState } from 'react';

import { TimeSlotWeekly, type ITimeSlotDay, type ITimeSlotValue } from '@/components/ui/time-slot';

const TIMES = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30'];

const COUNTS = [
  [4, 6, 0, 0, 10, 5],
  [5, 0, 9, 5, 2, 6],
  [6, 6, 10, 8, 10, 7],
  [7, 2, 1, 2, 3, 0],
];

/** Slots for a day from a row of counts. */
const slotsFrom = (counts: number[]) =>
  TIMES.map((time, index) => ({ time, available: counts[index] }));

const WEEK: ITimeSlotDay[] = [
  { date: new Date(2026, 3, 13), slots: slotsFrom(COUNTS[0]) },
  { date: new Date(2026, 3, 14), closed: 'holiday', closedReason: 'Ambedkar Jayanti' },
  { date: new Date(2026, 3, 15), slots: slotsFrom(COUNTS[1]) },
  { date: new Date(2026, 3, 16), slots: slotsFrom(COUNTS[2]) },
  { date: new Date(2026, 3, 17), slots: slotsFrom(COUNTS[3]) },
  { date: new Date(2026, 3, 18), closed: 'weekly-off' },
  { date: new Date(2026, 3, 19), closed: 'weekly-off' },
];

const TODAY = new Date(2026, 3, 13);

export default function Component() {
  const [value, setValue] = useState<ITimeSlotValue | null>(null);
  const handleCancel = () => setValue(null);
  const handleConfirm = () => {};

  return (
    <TimeSlotWeekly
      aria-label='Biometric appointment'
      days={WEEK}
      today={TODAY}
      value={value}
      onValueChange={setValue}
      onCancel={handleCancel}
      onConfirm={handleConfirm}
    />
  );
}`,
    files: [
      { path: 'components/examples/time-slot-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  TimeSlotCompactDemo: {
    name: 'TimeSlotCompactDemo',
    description: 'Time slot compact demo example',
    type: 'registry:example',
    component: TimeSlotCompactDemo,
    code: `'use client';

import { useState } from 'react';

import { TimeSlotCompact, type ITimeSlotDay, type ITimeSlotValue } from '@/components/ui/time-slot';

const TIMES = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30'];

const COUNTS = [
  [4, 6, 0, 0, 10, 5],
  [5, 0, 9, 5, 2, 6],
  [6, 6, 10, 8, 10, 7],
  [7, 2, 1, 2, 3, 0],
];

/** Slots for a day from a row of counts. */
const slotsFrom = (counts: number[]) =>
  TIMES.map((time, index) => ({ time, available: counts[index] }));

const MONTH: ITimeSlotDay[] = Array.from({ length: 30 }, (_, index) => {
  const date = new Date(2026, 3, index + 1);
  if (index + 1 === 14) return { date, closed: 'holiday', closedReason: 'Ambedkar Jayanti' };
  if (date.getDay() === 0 || date.getDay() === 6) return { date, closed: 'weekly-off' };
  if (index + 1 === 22) return { date, slots: [] };

  return { date, slots: slotsFrom(COUNTS[index % COUNTS.length]) };
});

const TODAY = new Date(2026, 3, 13);

export default function Component() {
  const [value, setValue] = useState<ITimeSlotValue | null>(null);
  const handleCancel = () => setValue(null);
  const handleConfirm = () => {};

  return (
    <TimeSlotCompact
      aria-label='Biometric appointment'
      days={MONTH}
      today={TODAY}
      value={value}
      onValueChange={setValue}
      onCancel={handleCancel}
      onConfirm={handleConfirm}
    />
  );
}`,
    files: [
      { path: 'components/examples/time-slot-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  VoiceRecorderDefault: {
    name: 'VoiceRecorderDefault',
    description: 'Voice recorder default example',
    type: 'registry:example',
    component: VoiceRecorderDefault,
    code: `'use client';

import { useEffect, useState } from 'react';

import { VoiceRecorder, type TVoiceRecorderStatus } from '@/components/ui/voice-recorder';

/** Simulated: a real app drives \`status\` from \`getUserMedia\` and \`MediaRecorder\`. */
export default function Component() {
  const [status, setStatus] = useState<TVoiceRecorderStatus>('idle');
  const [elapsed, setElapsed] = useState(0);
  const [position, setPosition] = useState(0);

  useEffect(() => {
    if (status !== 'recording') return;
    const timer = setInterval(() => setElapsed(seconds => seconds + 1), 1000);

    return () => clearInterval(timer);
  }, [status]);

  const goTo = (next: TVoiceRecorderStatus) => () => setStatus(next);
  const handleRecord = () => {
    setElapsed(0);
    setPosition(0);
    setStatus('recording');
  };

  return (
    <VoiceRecorder
      className='max-w-md'
      status={status}
      elapsed={elapsed}
      duration={elapsed}
      position={position}
      onSeek={setPosition}
      onRecord={handleRecord}
      onRerecord={handleRecord}
      onPause={goTo('paused')}
      onResume={goTo('recording')}
      onStop={goTo('completed')}
      onCancel={goTo('idle')}
      onDelete={goTo('idle')}
      onSubmitRecording={goTo('processing')}
    />
  );
}`,
    files: [
      { path: 'components/examples/voice-recorder-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  VoiceRecorderStates: {
    name: 'VoiceRecorderStates',
    description: 'Voice recorder states example',
    type: 'registry:example',
    component: VoiceRecorderStates,
    code: `'use client';

import { VoiceRecorder, type TVoiceRecorderStatus } from '@/components/ui/voice-recorder';

const STATES: TVoiceRecorderStatus[] = [
  'idle',
  'permission-required',
  'permission-denied',
  'recording',
  'paused',
  'processing',
  'completed',
  'failed',
];

/** Stands in for the handlers your app would pass. */
const noop = () => {};

export default function Component() {
  return (
    <div className='mobile:grid-cols-1 grid w-full grid-cols-2 items-start gap-6'>
      {STATES.map(status => (
        <VoiceRecorder
          key={status}
          status={status}
          elapsed={14}
          duration={280}
          onRecord={noop}
          onAllowPermission={noop}
          onDismissPermission={noop}
          onOpenSettings={noop}
          onTypeInstead={noop}
          onPause={noop}
          onResume={noop}
          onStop={noop}
          onCancel={noop}
          onDelete={noop}
          onRerecord={noop}
          onSubmitRecording={noop}
          onRetry={noop}
          onPlayingChange={noop}
          onSeek={noop}
        />
      ))}
    </div>
  );
}`,
    files: [
      { path: 'components/examples/voice-recorder-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  BiometricCaptureDefault: {
    name: 'BiometricCaptureDefault',
    description: 'Consent stage',
    type: 'registry:example',
    component: BiometricCaptureDefault,
    code: `import { BiometricCapture } from '@/components/ui/biometric-capture';

const noop = () => undefined;

export default function Component() {
  return (
    <BiometricCapture
      stage='consent'
      description='Example text: say what is captured, what it is matched against and what is stored.'
      labels={{ decline: 'Decline and use OTP' }}
      onDecline={noop}
    />
  );
}`,
    files: [
      {
        path: 'components/examples/biometric-capture-demo.tsx',
        type: 'registry:example',
        target: '',
      },
    ],
  },
  BiometricCaptureDeviceCheck: {
    name: 'BiometricCaptureDeviceCheck',
    description: 'Camera permission and device check stages',
    type: 'registry:example',
    component: BiometricCaptureDeviceCheck,
    code: `import { BiometricCapture } from '@/components/ui/biometric-capture';

const CHECKS = [
  { id: 'camera', label: 'Camera', status: 'ready' },
  { id: 'lighting', label: 'Lighting', status: 'ready' },
  { id: 'connection', label: 'Connection', status: 'pending' },
] as const;

export default function Component() {
  return (
    <div className='flex flex-wrap items-start gap-6'>
      <BiometricCapture
        stage='camera-permission'
        description='If it is blocked, allow the camera for this site in your browser settings.'
        aria-label='Camera permission example'
      />
      <BiometricCapture
        stage='device-check'
        checks={[...CHECKS]}
        aria-label='Device check example'
      />
    </div>
  );
}`,
    files: [
      {
        path: 'components/examples/biometric-capture-demo.tsx',
        type: 'registry:example',
        target: '',
      },
    ],
  },
  BiometricCaptureStages: {
    name: 'BiometricCaptureStages',
    description: 'Capture stages',
    type: 'registry:example',
    component: BiometricCaptureStages,
    code: `import { BiometricCapture } from '@/components/ui/biometric-capture';

const CAPTURE_STAGES = ['aligning', 'face-detected', 'liveness-check', 'processing'] as const;

export default function Component() {
  return (
    <div className='flex flex-wrap items-start gap-6'>
      {CAPTURE_STAGES.map(stage => (
        <BiometricCapture key={stage} stage={stage} aria-label={\`Example: \${stage}\`} />
      ))}
    </div>
  );
}`,
    files: [
      {
        path: 'components/examples/biometric-capture-demo.tsx',
        type: 'registry:example',
        target: '',
      },
    ],
  },
  BiometricCaptureResults: {
    name: 'BiometricCaptureResults',
    description: 'Success and failure stages',
    type: 'registry:example',
    component: BiometricCaptureResults,
    code: `import { BiometricCapture } from '@/components/ui/biometric-capture';

const noop = () => undefined;

export default function Component() {
  return (
    <div className='flex flex-wrap items-start gap-6'>
      <BiometricCapture stage='success' aria-label='Success example' onContinue={noop} />
      <BiometricCapture
        stage='failure'
        message='Liveness check failed'
        description='Attempt 1 of 2'
        notice='1 more attempt before lockout'
        aria-label='Failure example'
        onRetry={noop}
        onFallback={noop}
      />
      <BiometricCapture
        stage='failure-final'
        message='Liveness check failed'
        description='Attempt 2 of 2'
        notice='Your account is locked for 30 minutes'
        aria-label='Final failure example'
        labels={{ fallback: 'Verify with OTP instead' }}
        onFallback={noop}
      />
    </div>
  );
}`,
    files: [
      {
        path: 'components/examples/biometric-capture-demo.tsx',
        type: 'registry:example',
        target: '',
      },
    ],
  },
  FloatingActionMenuDefault: {
    name: 'FloatingActionMenuDefault',
    description: 'Joined floating action menu in both colours',
    type: 'registry:example',
    component: FloatingActionMenuDefault,
    code: `import { MessageCircle, Phone, Plus, Share2 } from 'lucide-react';
import {
  FloatingActionMenu,
  FloatingActionMenuContent,
  FloatingActionMenuItem,
  FloatingActionMenuTrigger,
} from '@/components/ui/floating-action-menu';

const COLORS = ['primary', 'light'] as const;

function Items() {
  return (
    <FloatingActionMenuContent>
      <FloatingActionMenuItem label='New application' icon={<Plus />} />
      <FloatingActionMenuItem label='Message' icon={<MessageCircle />} />
      <FloatingActionMenuItem label='Share' icon={<Share2 />} />
      <FloatingActionMenuItem label='Call' icon={<Phone />} />
    </FloatingActionMenuContent>
  );
}

export default function Component() {
  return (
    <div className='flex min-h-80 items-end gap-24'>
      {COLORS.map(color => (
        <FloatingActionMenu key={color} color={color}>
          <FloatingActionMenuTrigger aria-label={\`Quick actions, \${color}\`} />
          <Items />
        </FloatingActionMenu>
      ))}
    </div>
  );
}`,
    files: [
      {
        path: 'components/examples/floating-action-menu-demo.tsx',
        type: 'registry:example',
        target: '',
      },
    ],
  },
  FloatingActionMenuSpaced: {
    name: 'FloatingActionMenuSpaced',
    description: 'Spaced floating action menu',
    type: 'registry:example',
    component: FloatingActionMenuSpaced,
    code: `import { MessageCircle, Phone, Plus, Share2 } from 'lucide-react';
import {
  FloatingActionMenu,
  FloatingActionMenuContent,
  FloatingActionMenuItem,
  FloatingActionMenuTrigger,
} from '@/components/ui/floating-action-menu';

const COLORS = ['primary', 'light'] as const;

function Items() {
  return (
    <FloatingActionMenuContent>
      <FloatingActionMenuItem label='New application' icon={<Plus />} />
      <FloatingActionMenuItem label='Message' icon={<MessageCircle />} />
      <FloatingActionMenuItem label='Share' icon={<Share2 />} />
      <FloatingActionMenuItem label='Call' icon={<Phone />} />
    </FloatingActionMenuContent>
  );
}

export default function Component() {
  return (
    <div className='flex min-h-80 items-end gap-24'>
      {COLORS.map(color => (
        <FloatingActionMenu key={color} variant='spaced' color={color}>
          <FloatingActionMenuTrigger aria-label={\`Quick actions, \${color}\`} />
          <Items />
        </FloatingActionMenu>
      ))}
    </div>
  );
}`,
    files: [
      {
        path: 'components/examples/floating-action-menu-demo.tsx',
        type: 'registry:example',
        target: '',
      },
    ],
  },
  FloatingActionMenuLabelled: {
    name: 'FloatingActionMenuLabelled',
    description: 'Labelled floating action menu',
    type: 'registry:example',
    component: FloatingActionMenuLabelled,
    code: `import { MessageCircle, Phone, Plus, Share2 } from 'lucide-react';
import {
  FloatingActionMenu,
  FloatingActionMenuContent,
  FloatingActionMenuItem,
  FloatingActionMenuTrigger,
} from '@/components/ui/floating-action-menu';

const COLORS = ['primary', 'light'] as const;

function Items() {
  return (
    <FloatingActionMenuContent>
      <FloatingActionMenuItem label='New application' icon={<Plus />} />
      <FloatingActionMenuItem label='Message' icon={<MessageCircle />} />
      <FloatingActionMenuItem label='Share' icon={<Share2 />} />
      <FloatingActionMenuItem label='Call' icon={<Phone />} />
    </FloatingActionMenuContent>
  );
}

export default function Component() {
  return (
    <div className='flex min-h-80 items-end gap-40'>
      {COLORS.map(color => (
        <FloatingActionMenu key={color} variant='labelled' color={color}>
          <FloatingActionMenuTrigger aria-label={\`Quick actions, \${color}\`} />
          <Items />
        </FloatingActionMenu>
      ))}
    </div>
  );
}`,
    files: [
      {
        path: 'components/examples/floating-action-menu-demo.tsx',
        type: 'registry:example',
        target: '',
      },
    ],
  },
  MegaMenuDefault: {
    name: 'MegaMenuDefault',
    description: 'Category list with divided columns',
    type: 'registry:example',
    component: MegaMenuDefault,
    code: `import {
  MegaMenu,
  MegaMenuCategories,
  MegaMenuCategory,
  MegaMenuCategoryList,
  MegaMenuCategoryPanel,
  MegaMenuContent,
  MegaMenuGroup,
  MegaMenuGroupItem,
  MegaMenuGroups,
  MegaMenuItem,
  MegaMenuLink,
  MegaMenuList,
  MegaMenuTrigger,
} from '@/components/ui/mega-menu';

const GROUPS = [
  { title: 'Certificates', items: ['Birth certificate', 'Income certificate', 'Domicile'] },
  { title: 'Land and property', items: ['Land records', 'Property tax', 'Mutation'] },
  { title: 'Transport', items: ['Driving licence', 'Vehicle registration', 'Pay a challan'] },
  { title: 'Welfare', items: ['Ration card', 'Pensions', 'Scholarships'] },
];

const CATEGORIES = [
  { value: 'citizens', label: 'Citizens' },
  { value: 'business', label: 'Business' },
  { value: 'farmers', label: 'Farmers' },
];

function Groups({ count = 3 }: { count?: number }) {
  return GROUPS.slice(0, count).map(group => (
    <MegaMenuGroup key={group.title} title={group.title}>
      {group.items.map(item => (
        <MegaMenuGroupItem key={item} href='#'>
          {item}
        </MegaMenuGroupItem>
      ))}
    </MegaMenuGroup>
  ));
}

export default function Component() {
  return (
    <div className='relative mb-80 w-full'>
      <MegaMenu aria-label='Categories example'>
        <MegaMenuList>
          <MegaMenuItem>
            <MegaMenuTrigger>Services</MegaMenuTrigger>
            <MegaMenuContent>
              <MegaMenuCategories defaultValue='citizens'>
                <MegaMenuCategoryList aria-label='Audience'>
                  {CATEGORIES.map(category => (
                    <MegaMenuCategory key={category.value} value={category.value}>
                      {category.label}
                    </MegaMenuCategory>
                  ))}
                </MegaMenuCategoryList>
                {CATEGORIES.map((category, index) => (
                  <MegaMenuCategoryPanel key={category.value} value={category.value}>
                    <MegaMenuGroups columns={3} divided>
                      <Groups count={3 - index} />
                    </MegaMenuGroups>
                  </MegaMenuCategoryPanel>
                ))}
              </MegaMenuCategories>
            </MegaMenuContent>
          </MegaMenuItem>
          <MegaMenuItem>
            <MegaMenuLink href='#'>Contact</MegaMenuLink>
          </MegaMenuItem>
        </MegaMenuList>
      </MegaMenu>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/mega-menu-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  MegaMenuColumns: {
    name: 'MegaMenuColumns',
    description: 'Columns with icons, descriptions and tags',
    type: 'registry:example',
    component: MegaMenuColumns,
    code: `import { FileText, Landmark } from 'lucide-react';
import {
  MegaMenu,
  MegaMenuContent,
  MegaMenuGroup,
  MegaMenuGroupItem,
  MegaMenuGroups,
  MegaMenuItem,
  MegaMenuList,
  MegaMenuTrigger,
} from '@/components/ui/mega-menu';
import { Tag } from '@/components/ui/tag';

export default function Component() {
  return (
    <div className='relative mb-80 w-full'>
      <MegaMenu aria-label='Columns example'>
        <MegaMenuList>
          <MegaMenuItem>
            <MegaMenuTrigger>Services</MegaMenuTrigger>
            <MegaMenuContent>
              <MegaMenuGroups columns={3} divided>
                {['Popular', 'New', 'For families'].map((title, index) => (
                  <MegaMenuGroup key={title} title={title}>
                    <MegaMenuGroupItem
                      href='#'
                      icon={<FileText />}
                      description='Apply, renew or download a copy'
                      tag={index === 1 ? <Tag size='s'>New</Tag> : undefined}
                    >
                      Certificates
                    </MegaMenuGroupItem>
                    <MegaMenuGroupItem
                      href='#'
                      icon={<Landmark />}
                      description='Find a scheme you are eligible for'
                    >
                      Schemes
                    </MegaMenuGroupItem>
                  </MegaMenuGroup>
                ))}
              </MegaMenuGroups>
            </MegaMenuContent>
          </MegaMenuItem>
        </MegaMenuList>
      </MegaMenu>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/mega-menu-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  MegaMenuGrid: {
    name: 'MegaMenuGrid',
    description: 'Four-column grid of links',
    type: 'registry:example',
    component: MegaMenuGrid,
    code: `import {
  MegaMenu,
  MegaMenuContent,
  MegaMenuGroup,
  MegaMenuGroupItem,
  MegaMenuGroups,
  MegaMenuItem,
  MegaMenuList,
  MegaMenuTrigger,
} from '@/components/ui/mega-menu';

const GROUPS = [
  { title: 'Certificates', items: ['Birth certificate', 'Income certificate', 'Domicile'] },
  { title: 'Land and property', items: ['Land records', 'Property tax', 'Mutation'] },
  { title: 'Transport', items: ['Driving licence', 'Vehicle registration', 'Pay a challan'] },
  { title: 'Welfare', items: ['Ration card', 'Pensions', 'Scholarships'] },
];

function Groups({ count = 3 }: { count?: number }) {
  return GROUPS.slice(0, count).map(group => (
    <MegaMenuGroup key={group.title} title={group.title}>
      {group.items.map(item => (
        <MegaMenuGroupItem key={item} href='#'>
          {item}
        </MegaMenuGroupItem>
      ))}
    </MegaMenuGroup>
  ));
}

export default function Component() {
  return (
    <div className='relative mb-80 w-full'>
      <MegaMenu aria-label='Grid example'>
        <MegaMenuList>
          <MegaMenuItem>
            <MegaMenuTrigger>All services</MegaMenuTrigger>
            <MegaMenuContent>
              <MegaMenuGroups columns={4} className='lg:px-10'>
                <Groups count={4} />
              </MegaMenuGroups>
            </MegaMenuContent>
          </MegaMenuItem>
        </MegaMenuList>
      </MegaMenu>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/mega-menu-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  MegaMenuWithPromo: {
    name: 'MegaMenuWithPromo',
    description: 'Three columns beside promotional cards',
    type: 'registry:example',
    component: MegaMenuWithPromo,
    code: `import {
  MegaMenu,
  MegaMenuContent,
  MegaMenuGroup,
  MegaMenuGroupItem,
  MegaMenuGroups,
  MegaMenuItem,
  MegaMenuList,
  MegaMenuPromo,
  MegaMenuPromoCard,
  MegaMenuTrigger,
} from '@/components/ui/mega-menu';
import { Label1 } from '@/components/ui/typography';

const GROUPS = [
  { title: 'Certificates', items: ['Birth certificate', 'Income certificate', 'Domicile'] },
  { title: 'Land and property', items: ['Land records', 'Property tax', 'Mutation'] },
  { title: 'Transport', items: ['Driving licence', 'Vehicle registration', 'Pay a challan'] },
  { title: 'Welfare', items: ['Ration card', 'Pensions', 'Scholarships'] },
];

function Groups({ count = 3 }: { count?: number }) {
  return GROUPS.slice(0, count).map(group => (
    <MegaMenuGroup key={group.title} title={group.title}>
      {group.items.map(item => (
        <MegaMenuGroupItem key={item} href='#'>
          {item}
        </MegaMenuGroupItem>
      ))}
    </MegaMenuGroup>
  ));
}

function PromoCards() {
  return (
    <>
      <MegaMenuPromoCard href='#' className='bg-primary-100 flex items-end p-4'>
        <Label1 className='text-primary'>Link Aadhaar to your ration card</Label1>
      </MegaMenuPromoCard>
      <MegaMenuPromoCard href='#' className='bg-success-100 flex items-end p-4'>
        <Label1 className='text-success-text'>Scholarship applications are open</Label1>
      </MegaMenuPromoCard>
    </>
  );
}

export default function Component() {
  return (
    <div className='relative mb-96 w-full'>
      <MegaMenu aria-label='Promo example'>
        <MegaMenuList>
          <MegaMenuItem>
            <MegaMenuTrigger>Services</MegaMenuTrigger>
            <MegaMenuContent>
              <MegaMenuGroups columns={3} className='flex-[3]'>
                <Groups />
              </MegaMenuGroups>
              <MegaMenuPromo>
                <PromoCards />
              </MegaMenuPromo>
            </MegaMenuContent>
          </MegaMenuItem>
        </MegaMenuList>
      </MegaMenu>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/mega-menu-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  MegaMenuFramedCategories: {
    name: 'MegaMenuFramedCategories',
    description: 'Framed panel with categories and boxed icons',
    type: 'registry:example',
    component: MegaMenuFramedCategories,
    code: `import { Banknote, GraduationCap, HeartPulse, Home } from 'lucide-react';
import {
  MegaMenu,
  MegaMenuCategories,
  MegaMenuCategory,
  MegaMenuCategoryList,
  MegaMenuCategoryPanel,
  MegaMenuContent,
  MegaMenuGroup,
  MegaMenuGroupItem,
  MegaMenuItem,
  MegaMenuList,
  MegaMenuSection,
  MegaMenuTrigger,
} from '@/components/ui/mega-menu';

const CATEGORIES = [
  { value: 'citizens', label: 'Citizens' },
  { value: 'business', label: 'Business' },
  { value: 'farmers', label: 'Farmers' },
];

const SERVICES = [
  { icon: <HeartPulse />, label: 'Health', description: 'Hospitals, insurance and records' },
  { icon: <GraduationCap />, label: 'Education', description: 'Scholarships and results' },
  { icon: <Banknote />, label: 'Payments', description: 'Taxes, fees and refunds' },
  { icon: <Home />, label: 'Housing', description: 'Schemes and property tax' },
];

export default function Component() {
  return (
    <div className='relative mb-96 w-full'>
      <MegaMenu aria-label='Framed categories example'>
        <MegaMenuList>
          <MegaMenuItem>
            <MegaMenuTrigger>Services</MegaMenuTrigger>
            <MegaMenuContent layout='framed'>
              <MegaMenuCategories defaultValue='citizens'>
                <MegaMenuCategoryList aria-label='Audience'>
                  {CATEGORIES.map(category => (
                    <MegaMenuCategory key={category.value} value={category.value}>
                      {category.label}
                    </MegaMenuCategory>
                  ))}
                </MegaMenuCategoryList>
                {CATEGORIES.map(category => (
                  <MegaMenuCategoryPanel key={category.value} value={category.value}>
                    <MegaMenuSection
                      title={\`Services for \${category.label.toLowerCase()}\`}
                      description='Apply online, track your application and pay fees.'
                    >
                      <MegaMenuGroup className='[&>ul]:grid [&>ul]:gap-x-5 [&>ul]:gap-y-6 lg:[&>ul]:grid-cols-2'>
                        {SERVICES.map(service => (
                          <MegaMenuGroupItem
                            key={service.label}
                            href='#'
                            icon={service.icon}
                            iconStyle='boxed'
                            description={service.description}
                          >
                            {service.label}
                          </MegaMenuGroupItem>
                        ))}
                      </MegaMenuGroup>
                    </MegaMenuSection>
                  </MegaMenuCategoryPanel>
                ))}
              </MegaMenuCategories>
            </MegaMenuContent>
          </MegaMenuItem>
        </MegaMenuList>
      </MegaMenu>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/mega-menu-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  MegaMenuFramedPromo: {
    name: 'MegaMenuFramedPromo',
    description: 'Framed panel with columns and promotional cards',
    type: 'registry:example',
    component: MegaMenuFramedPromo,
    code: `import { Banknote, GraduationCap, HeartPulse, Home } from 'lucide-react';
import {
  MegaMenu,
  MegaMenuContent,
  MegaMenuGroup,
  MegaMenuGroupItem,
  MegaMenuGroups,
  MegaMenuItem,
  MegaMenuList,
  MegaMenuPromo,
  MegaMenuPromoCard,
  MegaMenuSection,
  MegaMenuTrigger,
} from '@/components/ui/mega-menu';
import { Label1 } from '@/components/ui/typography';

const SERVICES = [
  { icon: <HeartPulse />, label: 'Health', description: 'Hospitals, insurance and records' },
  { icon: <GraduationCap />, label: 'Education', description: 'Scholarships and results' },
  { icon: <Banknote />, label: 'Payments', description: 'Taxes, fees and refunds' },
  { icon: <Home />, label: 'Housing', description: 'Schemes and property tax' },
];

function PromoCards() {
  return (
    <>
      <MegaMenuPromoCard href='#' className='bg-primary-100 flex items-end p-4'>
        <Label1 className='text-primary'>Link Aadhaar to your ration card</Label1>
      </MegaMenuPromoCard>
      <MegaMenuPromoCard href='#' className='bg-success-100 flex items-end p-4'>
        <Label1 className='text-success-text'>Scholarship applications are open</Label1>
      </MegaMenuPromoCard>
    </>
  );
}

export default function Component() {
  return (
    <div className='relative mb-96 w-full'>
      <MegaMenu aria-label='Framed promo example'>
        <MegaMenuList>
          <MegaMenuItem>
            <MegaMenuTrigger>Services</MegaMenuTrigger>
            <MegaMenuContent layout='framed'>
              <MegaMenuSection>
                <MegaMenuGroups columns={3}>
                  {['Family', 'Money', 'Home'].map(title => (
                    <MegaMenuGroup key={title} title={title}>
                      {SERVICES.slice(0, 2).map(service => (
                        <MegaMenuGroupItem
                          key={service.label}
                          href='#'
                          icon={service.icon}
                          iconStyle='boxed'
                          description={service.description}
                        >
                          {service.label}
                        </MegaMenuGroupItem>
                      ))}
                    </MegaMenuGroup>
                  ))}
                </MegaMenuGroups>
              </MegaMenuSection>
              <MegaMenuPromo>
                <PromoCards />
              </MegaMenuPromo>
            </MegaMenuContent>
          </MegaMenuItem>
        </MegaMenuList>
      </MegaMenu>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/mega-menu-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  MegaMenuDropdown: {
    name: 'MegaMenuDropdown',
    description: '900px dropdown panel under the menu',
    type: 'registry:example',
    component: MegaMenuDropdown,
    code: `import {
  MegaMenu,
  MegaMenuContent,
  MegaMenuGroup,
  MegaMenuGroupItem,
  MegaMenuGroups,
  MegaMenuItem,
  MegaMenuList,
  MegaMenuTrigger,
} from '@/components/ui/mega-menu';

const GROUPS = [
  { title: 'Certificates', items: ['Birth certificate', 'Income certificate', 'Domicile'] },
  { title: 'Land and property', items: ['Land records', 'Property tax', 'Mutation'] },
  { title: 'Transport', items: ['Driving licence', 'Vehicle registration', 'Pay a challan'] },
  { title: 'Welfare', items: ['Ration card', 'Pensions', 'Scholarships'] },
];

function Groups({ count = 3 }: { count?: number }) {
  return GROUPS.slice(0, count).map(group => (
    <MegaMenuGroup key={group.title} title={group.title}>
      {group.items.map(item => (
        <MegaMenuGroupItem key={item} href='#'>
          {item}
        </MegaMenuGroupItem>
      ))}
    </MegaMenuGroup>
  ));
}

export default function Component() {
  return (
    <div className='relative mb-80 w-full'>
      <MegaMenu width='dropdown' aria-label='Dropdown example'>
        <MegaMenuList>
          <MegaMenuItem>
            <MegaMenuTrigger>Services</MegaMenuTrigger>
            <MegaMenuContent>
              <MegaMenuGroups columns={3} divided>
                <Groups />
              </MegaMenuGroups>
            </MegaMenuContent>
          </MegaMenuItem>
        </MegaMenuList>
      </MegaMenu>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/mega-menu-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  MobileAppHeaderDefault: {
    name: 'MobileAppHeaderDefault',
    description: 'Home screen header with emblem and service logo',
    type: 'registry:example',
    component: MobileAppHeaderDefault,
    code: `import { Bell, FileText, Landmark } from 'lucide-react';
import {
  MobileAppHeader,
  MobileAppHeaderAction,
  MobileAppHeaderBrand,
} from '@/components/ui/mobile-app-header';

export default function Component() {
  return (
    <div className='w-full max-w-md'>
      <MobileAppHeader
        title='Seva Portal'
        description='Department of Citizen Services'
        leading={<MobileAppHeaderBrand emblem={<Landmark />} logo={<FileText />} />}
        actions={
          <MobileAppHeaderAction aria-label='Notifications'>
            <Bell aria-hidden />
          </MobileAppHeaderAction>
        }
      />
    </div>
  );
}`,
    files: [
      {
        path: 'components/examples/mobile-app-header-demo.tsx',
        type: 'registry:example',
        target: '',
      },
    ],
  },
  MobileAppHeaderSurfaces: {
    name: 'MobileAppHeaderSurfaces',
    description: 'White, pattern and brand surfaces',
    type: 'registry:example',
    component: MobileAppHeaderSurfaces,
    code: `import { Search } from 'lucide-react';
import {
  MobileAppHeader,
  MobileAppHeaderAction,
  MobileAppHeaderMenu,
} from '@/components/ui/mobile-app-header';

const SURFACES = ['white', 'pattern', 'brand'] as const;

export default function Component() {
  return (
    <div className='flex w-full max-w-md flex-col gap-6'>
      {SURFACES.map(surface => (
        <MobileAppHeader
          key={surface}
          surface={surface}
          title='Seva Portal'
          description='Department of Citizen Services'
          leading={<MobileAppHeaderMenu aria-label={\`Open menu, \${surface}\`} />}
          actions={
            <MobileAppHeaderAction aria-label={\`Search, \${surface}\`}>
              <Search aria-hidden />
            </MobileAppHeaderAction>
          }
        />
      ))}
    </div>
  );
}`,
    files: [
      {
        path: 'components/examples/mobile-app-header-demo.tsx',
        type: 'registry:example',
        target: '',
      },
    ],
  },
  MobileAppHeaderInternal: {
    name: 'MobileAppHeaderInternal',
    description: 'Inner screen headers with a back button',
    type: 'registry:example',
    component: MobileAppHeaderInternal,
    code: `import { Search } from 'lucide-react';
import {
  MobileAppHeader,
  MobileAppHeaderAction,
  MobileAppHeaderBack,
} from '@/components/ui/mobile-app-header';

export default function Component() {
  return (
    <div className='flex w-full max-w-md flex-col gap-6'>
      <MobileAppHeader title='My documents' leading={<MobileAppHeaderBack />} />
      <MobileAppHeader
        align='center'
        title='My documents'
        description='12 saved'
        leading={<MobileAppHeaderBack />}
        actions={
          <MobileAppHeaderAction aria-label='Search documents'>
            <Search aria-hidden />
          </MobileAppHeaderAction>
        }
      />
    </div>
  );
}`,
    files: [
      {
        path: 'components/examples/mobile-app-header-demo.tsx',
        type: 'registry:example',
        target: '',
      },
    ],
  },
  SidebarDefault: {
    name: 'SidebarDefault',
    description: 'Organization sidebar with the department at the top',
    type: 'registry:example',
    component: SidebarDefault,
    code: `import {
  Bell,
  CircleHelp,
  CircleUser,
  ClipboardList,
  Landmark,
  LayoutGrid,
  LogOut,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { DropdownItem } from '@/components/ui/dropdown';
import {
  Sidebar,
  SidebarBrand,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarSub,
  SidebarToggle,
  SidebarUser,
} from '@/components/ui/sidebar';

function Navigation() {
  return (
    <SidebarContent aria-label='Services'>
      <SidebarGroup label='Services'>
        <SidebarItem href='#' icon={<LayoutGrid />} active>
          Dashboard
        </SidebarItem>
        <SidebarSub label='Applications' icon={<ClipboardList />} defaultOpen>
          <SidebarItem href='#'>In progress</SidebarItem>
          <SidebarItem href='#'>Approved</SidebarItem>
        </SidebarSub>
        <SidebarItem
          href='#'
          icon={<Bell />}
          badge={
            <Badge type='digit' label='3 unread'>
              3
            </Badge>
          }
        >
          Notifications
        </SidebarItem>
      </SidebarGroup>
      <SidebarGroup label='Account'>
        <SidebarItem href='#' icon={<CircleUser />}>
          My account
        </SidebarItem>
        <SidebarItem href='#' icon={<CircleHelp />}>
          Help and support
        </SidebarItem>
      </SidebarGroup>
    </SidebarContent>
  );
}

function Brand() {
  return (
    <SidebarBrand
      logo={<Landmark aria-hidden className='size-8' />}
      title='Revenue Department'
      subtitle='Citizen services'
    />
  );
}

function User() {
  return (
    <SidebarUser name='Asha Rao' description='District Officer' avatar='AR'>
      <DropdownItem>View profile</DropdownItem>
      <DropdownItem>Account settings</DropdownItem>
    </SidebarUser>
  );
}

export default function Component() {
  return (
    <Sidebar className='h-160'>
      <SidebarHeader>
        <Brand />
        <SidebarToggle />
      </SidebarHeader>
      <Navigation />
      <SidebarFooter>
        <SidebarGroup>
          <SidebarItem icon={<LogOut />}>Sign out</SidebarItem>
        </SidebarGroup>
        <User />
      </SidebarFooter>
    </Sidebar>
  );
}`,
    files: [{ path: 'components/examples/sidebar-demo.tsx', type: 'registry:example', target: '' }],
  },
  SidebarProfile: {
    name: 'SidebarProfile',
    description: 'Profile sidebar with the signed-in person at the top',
    type: 'registry:example',
    component: SidebarProfile,
    code: `import {
  Bell,
  CircleHelp,
  CircleUser,
  ClipboardList,
  Landmark,
  LayoutGrid,
  LogOut,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { DropdownItem } from '@/components/ui/dropdown';
import {
  Sidebar,
  SidebarBrand,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarSub,
  SidebarToggle,
  SidebarUser,
} from '@/components/ui/sidebar';

function Navigation() {
  return (
    <SidebarContent aria-label='Services'>
      <SidebarGroup label='Services'>
        <SidebarItem href='#' icon={<LayoutGrid />} active>
          Dashboard
        </SidebarItem>
        <SidebarSub label='Applications' icon={<ClipboardList />} defaultOpen>
          <SidebarItem href='#'>In progress</SidebarItem>
          <SidebarItem href='#'>Approved</SidebarItem>
        </SidebarSub>
        <SidebarItem
          href='#'
          icon={<Bell />}
          badge={
            <Badge type='digit' label='3 unread'>
              3
            </Badge>
          }
        >
          Notifications
        </SidebarItem>
      </SidebarGroup>
      <SidebarGroup label='Account'>
        <SidebarItem href='#' icon={<CircleUser />}>
          My account
        </SidebarItem>
        <SidebarItem href='#' icon={<CircleHelp />}>
          Help and support
        </SidebarItem>
      </SidebarGroup>
    </SidebarContent>
  );
}

function Brand() {
  return (
    <SidebarBrand
      logo={<Landmark aria-hidden className='size-8' />}
      title='Revenue Department'
      subtitle='Citizen services'
    />
  );
}

function User() {
  return (
    <SidebarUser name='Asha Rao' description='District Officer' avatar='AR'>
      <DropdownItem>View profile</DropdownItem>
      <DropdownItem>Account settings</DropdownItem>
    </SidebarUser>
  );
}

export default function Component() {
  return (
    <Sidebar className='h-160'>
      <SidebarHeader>
        <User />
        <SidebarToggle />
      </SidebarHeader>
      <Navigation />
      <SidebarFooter>
        <SidebarGroup>
          <SidebarItem icon={<LogOut />}>Sign out</SidebarItem>
        </SidebarGroup>
        <Brand />
      </SidebarFooter>
    </Sidebar>
  );
}`,
    files: [{ path: 'components/examples/sidebar-demo.tsx', type: 'registry:example', target: '' }],
  },
  SidebarCollapsed: {
    name: 'SidebarCollapsed',
    description: 'Sidebar collapsed to an icon rail',
    type: 'registry:example',
    component: SidebarCollapsed,
    code: `import {
  Bell,
  CircleHelp,
  CircleUser,
  ClipboardList,
  Landmark,
  LayoutGrid,
  LogOut,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { DropdownItem } from '@/components/ui/dropdown';
import {
  Sidebar,
  SidebarBrand,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarSub,
  SidebarToggle,
  SidebarUser,
} from '@/components/ui/sidebar';

function Navigation() {
  return (
    <SidebarContent aria-label='Services'>
      <SidebarGroup label='Services'>
        <SidebarItem href='#' icon={<LayoutGrid />} active>
          Dashboard
        </SidebarItem>
        <SidebarSub label='Applications' icon={<ClipboardList />} defaultOpen>
          <SidebarItem href='#'>In progress</SidebarItem>
          <SidebarItem href='#'>Approved</SidebarItem>
        </SidebarSub>
        <SidebarItem
          href='#'
          icon={<Bell />}
          badge={
            <Badge type='digit' label='3 unread'>
              3
            </Badge>
          }
        >
          Notifications
        </SidebarItem>
      </SidebarGroup>
      <SidebarGroup label='Account'>
        <SidebarItem href='#' icon={<CircleUser />}>
          My account
        </SidebarItem>
        <SidebarItem href='#' icon={<CircleHelp />}>
          Help and support
        </SidebarItem>
      </SidebarGroup>
    </SidebarContent>
  );
}

function Brand() {
  return (
    <SidebarBrand
      logo={<Landmark aria-hidden className='size-8' />}
      title='Revenue Department'
      subtitle='Citizen services'
    />
  );
}

function User() {
  return (
    <SidebarUser name='Asha Rao' description='District Officer' avatar='AR'>
      <DropdownItem>View profile</DropdownItem>
      <DropdownItem>Account settings</DropdownItem>
    </SidebarUser>
  );
}

export default function Component() {
  return (
    <Sidebar defaultCollapsed className='h-160'>
      <SidebarHeader>
        <Brand />
        <SidebarToggle />
      </SidebarHeader>
      <Navigation />
      <SidebarFooter>
        <SidebarGroup>
          <SidebarItem icon={<LogOut />}>Sign out</SidebarItem>
        </SidebarGroup>
        <User />
      </SidebarFooter>
    </Sidebar>
  );
}`,
    files: [{ path: 'components/examples/sidebar-demo.tsx', type: 'registry:example', target: '' }],
  },
  ConsentItemDefault: {
    name: 'ConsentItemDefault',
    description: 'Consent list with sub-items and a Select all checkbox',
    type: 'registry:example',
    component: ConsentItemDefault,
    registryDependencies: ['consent-item'],
    code: `import { Mail, MapPin, UserRound } from 'lucide-react';
import { ConsentItem, ConsentList } from '@/components/ui/consent-item';

const DOCUMENTS = [
  { value: 'aadhaar', label: 'Aadhaar Card', required: true },
  { value: 'pan', label: 'PAN' },
  { value: 'driving-licence', label: 'Driving Licence' },
];

export default function Component() {
  return (
    <ConsentList aria-label='Information to share' className='max-w-lg'>
      <ConsentItem title='Documents' subItems={DOCUMENTS} />
      <ConsentItem
        value='profile'
        icon={<UserRound />}
        title='Profile information'
        description='Name, Date of Birth, Gender'
      />
      <ConsentItem value='email' icon={<Mail />} title='Get your email' />
      <ConsentItem value='location' icon={<MapPin />} title='Location' />
    </ConsentList>
  );
}`,
    files: [
      { path: 'components/examples/consent-item-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  ConsentItemPurpose: {
    name: 'ConsentItemPurpose',
    description: 'Consent items with the purpose and how long data is kept',
    type: 'registry:example',
    component: ConsentItemPurpose,
    registryDependencies: ['consent-item'],
    code: `import { ConsentItem, ConsentList } from '@/components/ui/consent-item';
import { Body2 } from '@/components/ui/typography';

export default function Component() {
  return (
    <ConsentList aria-label='Who gets your data' className='max-w-lg'>
      <ConsentItem
        required
        value='bank'
        title='Bank of India'
        description='Gets your Aadhaar and name'
      >
        <Body2 className='text-neutral-700'>To match your account. Kept for 1 year.</Body2>
      </ConsentItem>
      <ConsentItem value='sms' title='SMS Gateway' description='Gets your mobile number'>
        <Body2 className='text-neutral-700'>
          To send status alerts. Kept until the scheme ends.
        </Body2>
      </ConsentItem>
    </ConsentList>
  );
}`,
    files: [
      { path: 'components/examples/consent-item-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  ConsentItemError: {
    name: 'ConsentItemError',
    description: 'Required consent item with an error',
    type: 'registry:example',
    component: ConsentItemError,
    registryDependencies: ['consent-item'],
    code: `import { FileText } from 'lucide-react';
import { ConsentItem, ConsentList } from '@/components/ui/consent-item';

export default function Component() {
  return (
    <ConsentList aria-label='Information needed' className='max-w-lg'>
      <ConsentItem
        required
        value='income'
        icon={<FileText />}
        title='Income records'
        description='From the Income Tax Department'
        error='Tick this to continue with your application.'
      />
    </ConsentList>
  );
}`,
    files: [
      { path: 'components/examples/consent-item-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  ConsentItemStatus: {
    name: 'ConsentItemStatus',
    description: 'Read-only consent list with the status of each item',
    type: 'registry:example',
    component: ConsentItemStatus,
    registryDependencies: ['consent-item'],
    code: `import { MapPin, UserRound } from 'lucide-react';
import { ConsentItem, ConsentList } from '@/components/ui/consent-item';
import { Tag } from '@/components/ui/tag';

const SHARED_DOCUMENTS = [
  { value: 'aadhaar', label: 'Aadhaar Card', end: <Tag color='success'>Shared</Tag> },
  { value: 'pan', label: 'PAN', end: <Tag color='neutral'>Not shared</Tag> },
];

export default function Component() {
  return (
    <ConsentList aria-label='Information you shared' className='max-w-lg'>
      <ConsentItem
        title='Documents'
        end={<Tag color='warning'>Partly shared</Tag>}
        subItems={SHARED_DOCUMENTS}
      />
      <ConsentItem
        icon={<UserRound />}
        title='Profile information'
        description='Name, Date of Birth, Gender'
        end={<Tag color='success'>Shared</Tag>}
      />
      <ConsentItem icon={<MapPin />} title='Location' end={<Tag color='neutral'>Not shared</Tag>} />
    </ConsentList>
  );
}`,
    files: [
      { path: 'components/examples/consent-item-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  PaymentSummaryDefault: {
    name: 'PaymentSummaryDefault',
    description: 'Fee lines with a total',
    type: 'registry:example',
    component: PaymentSummaryDefault,
    registryDependencies: ['payment-summary'],
    code: `import { PaymentSummary, PaymentSummaryLine, PaymentSummaryTotal } from '@/components/ui/payment-summary';

export default function Component() {
  return (
    <PaymentSummary title='Income Certificate Application' className='max-w-md'>
      <PaymentSummaryLine label='Application fee' amount={30} />
      <PaymentSummaryLine label='Processing charge' amount={5} />
      <PaymentSummaryLine label='GST (18%)' amount={6.3} />
      <PaymentSummaryTotal amount={41.3} />
    </PaymentSummary>
  );
}`,
    files: [
      {
        path: 'components/examples/payment-summary-demo.tsx',
        type: 'registry:example',
        target: '',
      },
    ],
  },
  PaymentSummaryWaived: {
    name: 'PaymentSummaryWaived',
    description: 'Waived fees with the old amounts struck through',
    type: 'registry:example',
    component: PaymentSummaryWaived,
    registryDependencies: ['payment-summary'],
    code: `import { PaymentSummary, PaymentSummaryLine, PaymentSummaryTotal } from '@/components/ui/payment-summary';

export default function Component() {
  return (
    <PaymentSummary tone='success' title='Fee waived' className='max-w-md'>
      <PaymentSummaryLine label='Application fee' amount={0} originalAmount={30} />
      <PaymentSummaryLine label='Processing charge' amount={0} originalAmount={5} />
      <PaymentSummaryLine label='GST (18%)' amount={0} originalAmount={6.3} />
      <PaymentSummaryTotal label='Total payable' amount={0} originalAmount={41.3} />
    </PaymentSummary>
  );
}`,
    files: [
      {
        path: 'components/examples/payment-summary-demo.tsx',
        type: 'registry:example',
        target: '',
      },
    ],
  },
  PaymentSummaryReceipt: {
    name: 'PaymentSummaryReceipt',
    description: 'Receipt with a copyable transaction ID',
    type: 'registry:example',
    component: PaymentSummaryReceipt,
    registryDependencies: ['payment-summary'],
    code: `import { PaymentSummary, PaymentSummaryDetail, PaymentSummaryLine } from '@/components/ui/payment-summary';

export default function Component() {
  return (
    <PaymentSummary tone='success' title='Payment receipt' className='max-w-md'>
      <PaymentSummaryLine label='Amount paid' amount={41.3} />
      <PaymentSummaryDetail
        label='Transaction ID'
        copyText='PG2026MH04127TX'
        copyLabel='Copy transaction ID'
      >
        PG2026MH04127TX
      </PaymentSummaryDetail>
      <PaymentSummaryDetail label='Method'>UPI</PaymentSummaryDetail>
      <PaymentSummaryDetail label='Date and time'>12 Apr 2026, 2:34 PM IST</PaymentSummaryDetail>
    </PaymentSummary>
  );
}`,
    files: [
      {
        path: 'components/examples/payment-summary-demo.tsx',
        type: 'registry:example',
        target: '',
      },
    ],
  },
  PaymentSummaryFailed: {
    name: 'PaymentSummaryFailed',
    description: 'Details of a failed payment',
    type: 'registry:example',
    component: PaymentSummaryFailed,
    registryDependencies: ['payment-summary'],
    code: `import { PaymentSummary, PaymentSummaryDetail, PaymentSummaryLine } from '@/components/ui/payment-summary';

export default function Component() {
  return (
    <PaymentSummary tone='error' title='Failed payment' className='max-w-md'>
      <PaymentSummaryDetail label='Reason'>Bank declined</PaymentSummaryDetail>
      <PaymentSummaryLine label='Attempted amount' amount={41.3} />
      <PaymentSummaryDetail label='Method'>UPI</PaymentSummaryDetail>
      <PaymentSummaryDetail label='Date and time'>12 Apr 2026, 2:34 PM IST</PaymentSummaryDetail>
    </PaymentSummary>
  );
}`,
    files: [
      {
        path: 'components/examples/payment-summary-demo.tsx',
        type: 'registry:example',
        target: '',
      },
    ],
  },
  StatCardDefault: {
    name: 'StatCardDefault',
    description: 'Totals with an attention mark',
    type: 'registry:example',
    component: StatCardDefault,
    registryDependencies: ['stat-card'],
    code: `import { StatCard, StatCardGroup } from '@/components/ui/stat-card';

export default function Component() {
  return (
    <StatCardGroup aria-label='Your applications' className='w-full'>
      <StatCard value={2} label='Active' />
      <StatCard value={1} label='Needs attention' attention />
      <StatCard value={5} label='Completed' />
      <StatCard value={8} label='Total' />
    </StatCardGroup>
  );
}`,
    files: [
      { path: 'components/examples/stat-card-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  StatCardIcon: {
    name: 'StatCardIcon',
    description: 'With an icon',
    type: 'registry:example',
    component: StatCardIcon,
    registryDependencies: ['stat-card'],
    code: `import { CircleCheck, Clock, Inbox } from 'lucide-react';
import { StatCard, StatCardGroup } from '@/components/ui/stat-card';

export default function Component() {
  return (
    <StatCardGroup aria-label='Applications by stage' className='w-full'>
      <StatCard value={24} label='New' icon={<Inbox />} />
      <StatCard value={61} label='In review' icon={<Clock />} />
      <StatCard value={148} label='Decided' icon={<CircleCheck />} />
    </StatCardGroup>
  );
}`,
    files: [
      { path: 'components/examples/stat-card-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  StatCardTrend: {
    name: 'StatCardTrend',
    description: 'With a trend since last week',
    type: 'registry:example',
    component: StatCardTrend,
    registryDependencies: ['stat-card'],
    code: `import { StatCard, StatCardGroup } from '@/components/ui/stat-card';

export default function Component() {
  return (
    <StatCardGroup aria-label='This week' className='w-full'>
      <StatCard
        value='1,284'
        label='Applications received'
        trend={{ label: '12% more than last week', direction: 'up' }}
      />
      <StatCard
        value={7}
        label='Past the time limit'
        attention='Needs attention'
        trend={{ label: '3 more than last week', direction: 'up', tone: 'negative' }}
      />
      <StatCard
        value='6 days'
        label='Average time to decide'
        trend={{ label: '2 days less than last week', direction: 'down', tone: 'positive' }}
      />
    </StatCardGroup>
  );
}`,
    files: [
      { path: 'components/examples/stat-card-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  StatCardLink: {
    name: 'StatCardLink',
    description: 'The whole card as a link',
    type: 'registry:example',
    component: StatCardLink,
    registryDependencies: ['stat-card'],
    code: `import { Clock, FileText } from 'lucide-react';
import { StatCard, StatCardGroup } from '@/components/ui/stat-card';

export default function Component() {
  return (
    <StatCardGroup aria-label='Go to a list' className='w-full'>
      <StatCard value={3} label='Pending tasks' icon={<Clock />} href='#pending-tasks' />
      <StatCard value={8} label='Applications' icon={<FileText />} href='#applications' />
    </StatCardGroup>
  );
}`,
    files: [
      { path: 'components/examples/stat-card-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  SessionTimerDefault: {
    name: 'SessionTimerDefault',
    description: 'Countdown with a bar.',
    type: 'registry:example',
    component: SessionTimerDefault,
    registryDependencies: ['session-timer'],
    code: `import { useCallback, useState } from 'react';
import { Button } from '@/components/ui/button';
import { SessionTimer } from '@/components/ui/session-timer';

/** A real deadline comes from your server. */
const inSeconds = (seconds: number) => Date.now() + seconds * 1000;

export default function Component() {
  const [deadline, setDeadline] = useState(() => inSeconds(287));
  const handleRestart = useCallback(() => setDeadline(inSeconds(287)), []);

  return (
    <div className='flex w-full max-w-sm flex-col items-center gap-6'>
      <SessionTimer deadline={deadline} duration={600} />
      <Button variant='outline' onClick={handleRestart}>
        Restart
      </Button>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/session-timer-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  SessionTimerWarning: {
    name: 'SessionTimerWarning',
    description: 'Warning state in the last minute.',
    type: 'registry:example',
    component: SessionTimerWarning,
    registryDependencies: ['session-timer'],
    code: `import { useState } from 'react';
import { SessionTimer } from '@/components/ui/session-timer';

/** A real deadline comes from your server. */
const inSeconds = (seconds: number) => Date.now() + seconds * 1000;

export default function Component() {
  const [deadline] = useState(() => inSeconds(57));

  return (
    <div className='w-full max-w-sm'>
      <SessionTimer deadline={deadline} duration={300} />
    </div>
  );
}`,
    files: [
      { path: 'components/examples/session-timer-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  SessionTimerExpire: {
    name: 'SessionTimerExpire',
    description: 'Calls onExpire once when the time is up.',
    type: 'registry:example',
    component: SessionTimerExpire,
    registryDependencies: ['session-timer'],
    code: `import { useCallback, useState } from 'react';
import { Button } from '@/components/ui/button';
import { SessionTimer } from '@/components/ui/session-timer';
import { Body2 } from '@/components/ui/typography';

/** A real deadline comes from your server. */
const inSeconds = (seconds: number) => Date.now() + seconds * 1000;

export default function Component() {
  const [deadline, setDeadline] = useState(() => inSeconds(10));
  const [expired, setExpired] = useState(false);
  const handleExpire = useCallback(() => setExpired(true), []);
  const handleRestart = useCallback(() => {
    setExpired(false);
    setDeadline(inSeconds(10));
  }, []);

  return (
    <div className='flex w-full max-w-sm flex-col items-center gap-4 text-center'>
      <SessionTimer deadline={deadline} duration={10} onExpire={handleExpire} />
      <Body2>{expired ? 'onExpire was called once.' : 'Waiting for the deadline.'}</Body2>
      <Button variant='outline' onClick={handleRestart}>
        Restart
      </Button>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/session-timer-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  SessionTimerInline: {
    name: 'SessionTimerInline',
    description: 'Only the time, inside a line of text.',
    type: 'registry:example',
    component: SessionTimerInline,
    registryDependencies: ['session-timer'],
    code: `import { useState } from 'react';
import { SessionCountdown } from '@/components/ui/session-timer';

/** A real deadline comes from your server. */
const inSeconds = (seconds: number) => Date.now() + seconds * 1000;

export default function Component() {
  const [deadline] = useState(() => inSeconds(1723));

  return (
    <div className='text-neutral text-sm'>
      Locked for <SessionCountdown deadline={deadline} className='font-semibold' />
    </div>
  );
}`,
    files: [
      { path: 'components/examples/session-timer-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  IndiaMapDefault: {
    name: 'IndiaMapDefault',
    description: 'Values by state.',
    type: 'registry:example',
    component: IndiaMapDefault,
    registryDependencies: ['india-map'],
    code: `import { IndiaMap } from '@/components/ui/india-map';
import type { TIndiaMapData } from '@/components/ui/india-map';

/** Sample figures, not real statistics. */
const APPLICATIONS: TIndiaMapData = {
  AN: 420,
  AP: 18200,
  AR: 910,
  AS: 9600,
  BR: 24100,
  CG: 8800,
  CH: 760,
  DH: 540,
  DL: 16900,
  GA: 1300,
  GJ: 21400,
  HP: 4100,
  HR: 11800,
  JH: 9900,
  JK: 5200,
  KA: 26300,
  KL: 19700,
  LA: 310,
  LD: 90,
  MH: 34800,
  ML: 1500,
  MN: 1700,
  MP: 20600,
  MZ: 870,
  NL: 980,
  OD: 13300,
  PB: 12100,
  PY: 1100,
  RJ: 22900,
  SK: 620,
  TN: 28400,
  TR: 2100,
  TS: 17600,
  UK: 5900,
  UP: 38200,
  WB: 23700,
};

export default function Component() {
  return <IndiaMap label='Applications received' data={APPLICATIONS} />;
}`,
    files: [
      { path: 'components/examples/india-map-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  IndiaMapSelectable: {
    name: 'IndiaMapSelectable',
    description: 'Choosing a state.',
    type: 'registry:example',
    component: IndiaMapSelectable,
    registryDependencies: ['india-map'],
    code: `import { useState } from 'react';
import { IndiaMap } from '@/components/ui/india-map';
import { Body2 } from '@/components/ui/typography';
import { INDIA_STATES } from '@/lib/india-map-data';
import type { TIndiaMapData } from '@/components/ui/india-map';
import type { TIndiaStateCode } from '@/lib/india-map-data';

/** Sample figures, not real statistics. */
const APPLICATIONS: TIndiaMapData = {
  AN: 420,
  AP: 18200,
  AR: 910,
  AS: 9600,
  BR: 24100,
  CG: 8800,
  CH: 760,
  DH: 540,
  DL: 16900,
  GA: 1300,
  GJ: 21400,
  HP: 4100,
  HR: 11800,
  JH: 9900,
  JK: 5200,
  KA: 26300,
  KL: 19700,
  LA: 310,
  LD: 90,
  MH: 34800,
  ML: 1500,
  MN: 1700,
  MP: 20600,
  MZ: 870,
  NL: 980,
  OD: 13300,
  PB: 12100,
  PY: 1100,
  RJ: 22900,
  SK: 620,
  TN: 28400,
  TR: 2100,
  TS: 17600,
  UK: 5900,
  UP: 38200,
  WB: 23700,
};

export default function Component() {
  const [selected, setSelected] = useState<TIndiaStateCode | null>('KA');
  const name = INDIA_STATES.find(({ code }) => code === selected)?.name;

  return (
    <div className='flex w-full flex-col gap-4'>
      <IndiaMap
        label='Choose a state'
        data={APPLICATIONS}
        selected={selected}
        onSelect={setSelected}
      />
      <Body2 role='status' className='text-neutral text-center'>
        Showing services for {name}
      </Body2>
    </div>
  );
}`,
    files: [
      { path: 'components/examples/india-map-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  IndiaMapThresholds: {
    name: 'IndiaMapThresholds',
    description: 'Custom colour steps and missing values.',
    type: 'registry:example',
    component: IndiaMapThresholds,
    registryDependencies: ['india-map'],
    code: `import { IndiaMap } from '@/components/ui/india-map';
import type { TIndiaMapData } from '@/components/ui/india-map';

/** Service delivery rate where it has been reported. */
const ON_TIME: TIndiaMapData = { KA: 94, KL: 97, MH: 88, TN: 91, GJ: 83, RJ: 72, UP: 68, AS: 76 };

const ON_TIME_STEPS: [number, number, number, number] = [70, 80, 90, 95];

/** 94 becomes 94%. */
const formatPercent = (value: number) => \`\${value}%\`;

export default function Component() {
  return (
    <IndiaMap
      label='Services delivered on time'
      data={ON_TIME}
      thresholds={ON_TIME_STEPS}
      formatValue={formatPercent}
      noDataLabel='Not reported'
    />
  );
}`,
    files: [
      { path: 'components/examples/india-map-demo.tsx', type: 'registry:example', target: '' },
    ],
  },
  NotificationItemDefault: {
    name: 'NotificationItemDefault',
    description: 'Notifications grouped by date, with an unread one',
    type: 'registry:example',
    component: NotificationItemDefault,
    registryDependencies: ['notification-item'],
    code: `import { Link } from '@/components/ui/link';
import { NotificationGroup, NotificationItem, NotificationList } from '@/components/ui/notification-item';

export default function Component() {
  return (
    <NotificationList className='max-w-lg'>
      <NotificationGroup label='Today'>
        <NotificationItem
          unread
          tone='error'
          category='Action required'
          title='Income Certificate: income proof needed'
          time='10:24 AM'
          dateTime='2026-04-10T10:24+05:30'
          action={
            <Link href='#upload' size='s'>
              Upload now
            </Link>
          }
        >
          Upload your income proof by 15 Apr to avoid rejection.
        </NotificationItem>
        <NotificationItem
          category='Status update'
          title='Income Certificate: under review'
          time='8:03 AM'
          dateTime='2026-04-10T08:03+05:30'
        >
          Your documents were verified. An officer is reviewing the application.
        </NotificationItem>
      </NotificationGroup>
      <NotificationGroup label='Yesterday'>
        <NotificationItem
          tone='warning'
          category='Reminder'
          title='Draft expiring: Income Certificate'
          time='8:03 AM'
          dateTime='2026-04-09T08:03+05:30'
        >
          Your draft expires in 5 days.
        </NotificationItem>
      </NotificationGroup>
    </NotificationList>
  );
}`,
    files: [
      {
        path: 'components/examples/notification-item-demo.tsx',
        type: 'registry:example',
        target: '',
      },
    ],
  },
  NotificationItemTones: {
    name: 'NotificationItemTones',
    description: 'The five tones of the dot',
    type: 'registry:example',
    component: NotificationItemTones,
    registryDependencies: ['notification-item'],
    code: `import { NotificationGroup, NotificationItem, NotificationList } from '@/components/ui/notification-item';

export default function Component() {
  return (
    <NotificationList className='max-w-lg'>
      <NotificationGroup label='Kinds of notification'>
        <NotificationItem
          tone='error'
          category='Action required'
          title='Upload your income proof'
        />
        <NotificationItem tone='warning' category='Reminder' title='Your draft expires in 5 days' />
        <NotificationItem category='Status update' title='Your documents were verified' />
        <NotificationItem tone='success' category='Approved' title='Your certificate is ready' />
        <NotificationItem tone='info' category='Info' title='PAN Correction: under review' />
      </NotificationGroup>
    </NotificationList>
  );
}`,
    files: [
      {
        path: 'components/examples/notification-item-demo.tsx',
        type: 'registry:example',
        target: '',
      },
    ],
  },
  NotificationItemDismissible: {
    name: 'NotificationItemDismissible',
    description: 'Notifications that can be dismissed',
    type: 'registry:example',
    component: NotificationItemDismissible,
    registryDependencies: ['notification-item'],
    code: `import { useCallback, useState } from 'react';
import { Button } from '@/components/ui/button';
import { NotificationGroup, NotificationItem, NotificationList } from '@/components/ui/notification-item';

const INITIAL_ITEMS = [
  { id: 'income', title: 'Income Certificate: under review' },
  { id: 'birth', title: 'Birth Certificate: submitted' },
  { id: 'pan', title: 'PAN Correction: under review' },
];

export default function Component() {
  const [items, setItems] = useState(INITIAL_ITEMS);
  const handleReset = useCallback(() => setItems(INITIAL_ITEMS), []);
  const dismiss = (id: string) => setItems(current => current.filter(item => item.id !== id));

  if (items.length === 0) {
    return (
      <Button variant='outline' onClick={handleReset}>
        Show the notifications again
      </Button>
    );
  }

  return (
    <NotificationList className='max-w-lg'>
      <NotificationGroup label='Earlier this week'>
        {items.map(({ id, title }) => (
          <NotificationItem
            key={id}
            tone='info'
            category='Info'
            title={title}
            time='8:03 AM'
            onDismiss={dismiss.bind(null, id)}
          />
        ))}
      </NotificationGroup>
    </NotificationList>
  );
}`,
    files: [
      {
        path: 'components/examples/notification-item-demo.tsx',
        type: 'registry:example',
        target: '',
      },
    ],
  },
  EscalationPathDefault: {
    name: 'EscalationPathDefault',
    description: 'Card with a heading and three levels, the first one active',
    type: 'registry:example',
    component: EscalationPathDefault,
    registryDependencies: ['escalation-path'],
    code: `import { EscalationLevel, EscalationLevels, EscalationPath, EscalationPathDescription, EscalationPathTitle } from '@/components/ui/escalation-path';

export default function Component() {
  return (
    <EscalationPath className='max-w-xl'>
      <EscalationPathTitle>Escalation path</EscalationPathTitle>
      <EscalationPathDescription>
        Your grievance moves up a level if it is not resolved in time.
      </EscalationPathDescription>
      <EscalationLevels aria-label='Escalation path'>
        <EscalationLevel
          level={1}
          officer='District Grievance Officer'
          office='Revenue Department, Pune'
          due='14 Apr 2026'
          status='current'
        />
        <EscalationLevel level={2} officer='State Appellate Authority'>
          Takes over if level 1 misses its due date.
        </EscalationLevel>
        <EscalationLevel level={3} officer='CPGRAMS (national portal)'>
          Final escalation level.
        </EscalationLevel>
      </EscalationLevels>
    </EscalationPath>
  );
}`,
    files: [
      {
        path: 'components/examples/escalation-path-demo.tsx',
        type: 'registry:example',
        target: '',
      },
    ],
  },
  EscalationPathEscalated: {
    name: 'EscalationPathEscalated',
    description: 'Levels only, after the case moved up from level 1',
    type: 'registry:example',
    component: EscalationPathEscalated,
    registryDependencies: ['escalation-path'],
    code: `import { EscalationLevel, EscalationLevels } from '@/components/ui/escalation-path';

export default function Component() {
  return (
    <EscalationLevels aria-label='Escalation of GRV-2026-MH-04127' className='w-full max-w-xl'>
      <EscalationLevel
        level={1}
        officer='District Grievance Officer'
        office='Revenue Department, Pune'
        due='14 Apr 2026'
        status='completed'
        statusLabel='Not resolved in time'
      />
      <EscalationLevel
        level={2}
        officer='State Appellate Authority'
        office='Revenue Department, Mumbai'
        due='29 Apr 2026'
        status='current'
      />
      <EscalationLevel level={3} officer='CPGRAMS (national portal)' />
    </EscalationLevels>
  );
}`,
    files: [
      {
        path: 'components/examples/escalation-path-demo.tsx',
        type: 'registry:example',
        target: '',
      },
    ],
  },
};
