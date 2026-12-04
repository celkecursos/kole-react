// Order matters: tokens → base → components (each component imports its own CSS).
import './styles/tokens.css';
import './styles/base.css';

// Utilities
export { cx } from './utils/cx';
export { Icon, registerIcons, type IconProp, type IconProps, type IconName } from './utils/Icon';
export { applyMask, unmask, MASKS, type Mask } from './utils/mask';
export type { Severity, Option } from './utils/types';
export * from './utils/validators';
export * from './utils/fieldTypes';
export * from './utils/constants';
export * from './utils/text';
export * from './utils/dates';
export * from './utils/time';
export * from './utils/money';
export * from './utils/period';

// Idioma
export {
  BUILTIN_LANGUAGES,
  DEFAULT_LANGUAGE,
  activeLanguage,
  weekdayNames,
  dateFormat,
  listFormat,
  numberFormat,
  interpolate,
  localeOf,
  monthNames,
  pluralize,
  type Language,
  type BuiltinLanguage,
  type Plural,
} from './i18n/languages';
export { messagesPtBR, type Messages } from './i18n/pt-BR';
export { messagesEn } from './i18n/en';
export { messagesEs } from './i18n/es';
export { DICTIONARIES, getMessages, type PartialMessages } from './i18n/messages';
export { useLanguage, useMessages } from './i18n/context';
export { LanguagePicker, type LanguagePickerProps } from './components/LanguagePicker/LanguagePicker';
export { Flag } from './components/LanguagePicker/Flag';
export * from './utils/entity';
export * from './utils/attachments';
export * from './utils/jwt';
export * from './utils/severity';
export * from './utils/password';
export * from './utils/picklist';

// Provedores
export {
  UiProvider,
  PreferencesProvider,
  usePreferences,
  useOptionalPreferences,
  initialThemeScript,
  type Preferences,
  type PreferencesProviderProps,
  type Theme,
  type Density,
} from './components/Preferences/Preferences';
export {
  ToastProvider,
  useToast,
  Toast,
  type ToastApi,
  type ToastOptions,
  type ToastProps,
  type ToastColor,
  type ToastAppearance,
  type ToastPosition,
} from './components/Toast/Toast';
export {
  ConfirmProvider,
  useConfirm,
  type ConfirmOptions,
  type RemoveOptions,
  type NoticeOptions,
  type ConfirmFn,
} from './components/Confirm/Confirm';

// Layout
export {
  AppShell,
  type AppShellProps,
  type NavItem,
  type NavSection,
  type Brand,
  type ShellUser,
  type MenuItem,
  type Notification,
  type LinkProps,
} from './components/AppShell/AppShell';
export { CommandSearch, type CommandSearchProps, type SearchItem } from './components/CommandSearch/CommandSearch';
export { PageHeader, type PageHeaderProps } from './components/PageHeader/PageHeader';
export {
  Breadcrumb,
  useBreadcrumb,
  menuPath,
  type BreadcrumbProps,
  type BreadcrumbItem,
  type BreadcrumbStyle,
  type BreadcrumbSeparator,
} from './components/Breadcrumb/Breadcrumb';
export { Welcome, type WelcomeProps } from './components/Welcome/Welcome';
export {
  LoginScreen,
  type LoginScreenProps,
  type LoginCredentials,
  type LoginResult,
  type LoginIntro,
} from './components/LoginScreen/LoginScreen';
export { ErrorScreen, type ErrorScreenProps } from './components/ErrorScreen/ErrorScreen';
export { Tabs, Tab, type TabsProps, type TabProps, type TabsVariant, type TabsAlign } from './components/Tabs/Tabs';
export { Card, CardGroup, type CardProps, type CardColor } from './components/Card/Card';
export { Collapsible, type CollapsibleProps } from './components/Collapsible/Collapsible';
export { Carousel, type CarouselProps, type CarouselSlide } from './components/Carousel/Carousel';
export {
  DragBoard,
  type DragBoardProps,
  type DragColumn,
  type BoardPosition,
  type ItemDrop,
  type ColumnDrop,
} from './components/DragBoard/DragBoard';
export { Kanban, type KanbanProps, type KanbanColumn } from './components/Kanban/Kanban';
export { KanbanCard, type KanbanCardProps } from './components/Kanban/KanbanCard';
export {
  PriorityBadge,
  DueBadge,
  Tag,
  type PriorityBadgeProps,
  type DueBadgeProps,
  type TagProps,
} from './components/Kanban/Parts';
export {
  PRIORITIES,
  TASK_STATUSES,
  type KanbanColor,
  type Priority,
  type KanbanTag,
  type TaskStatus,
  type SubtaskCount,
} from './components/Kanban/types';
export {
  TaskList,
  type TaskListProps,
  type TaskItem,
  type TaskReorder,
} from './components/TaskList/TaskList';
export {
  Accordion,
  AccordionItem,
  type AccordionProps,
  type AccordionItemProps,
  type AccordionColor,
  type AccordionVariant,
} from './components/Accordion/Accordion';

// Actions
export { Button, type ButtonProps, type ButtonSeverity, type ButtonAppearance, type ButtonDefaults } from './components/Button/Button';
export { RowAction, type RowActionProps } from './components/RowAction/RowAction';
export {
  ButtonGroup,
  ToggleGroup,
  ButtonToolbar,
  type ButtonGroupProps,
  type ToggleGroupProps,
  type ToggleOption,
  type ButtonToolbarProps,
} from './components/ButtonGroup/ButtonGroup';
export { Tooltip, type TooltipProps, type TooltipPlacement, type TooltipColor } from './components/Tooltip/Tooltip';
export {
  Popover,
  type PopoverProps,
  type PopoverPlacement,
  type PopoverColor,
  type PopoverAppearance,
  type PopoverTrigger,
} from './components/Popover/Popover';
export {
  DropdownMenu,
  type DropdownMenuProps,
  type DropdownMenuItem,
  type MenuDirection,
  type MenuAlign,
  type MenuCloseOn,
  type MenuTriggerProps,
} from './components/DropdownMenu/DropdownMenu';

// Form
export { Form, FormSection, type FormProps, type FormSectionProps, type FormMenuItem } from './components/Form/Form';
export {
  Field,
  useFieldIds,
  useFieldValidation,
  RevealFieldsCtx,
  REQUIRED_MESSAGE,
  type FieldProps,
  type FieldBaseProps,
} from './components/Field/Field';
export {
  TextField,
  CpfField,
  CnpjField,
  CepField,
  PhoneField,
  LicensePlateField,
  CpfCnpjField,
  RenavamField,
  ChassisField,
  CnhField,
  ImeiField,
  type PhoneFieldProps,
  EmailField,
  DateField,
  TimeField,
  DateTimeField,
  CurrencyField,
  type CurrencyFieldProps,
  IntegerField,
  type TextFieldProps,
} from './components/TextField/TextField';
export { TextareaField, type TextareaFieldProps } from './components/TextareaField/TextareaField';
export { PasswordField, type PasswordFieldProps } from './components/PasswordField/PasswordField';
export {
  SelectField,
  MultiSelectField,
  type SelectFieldProps,
  type MultiSelectFieldProps,
} from './components/SelectField/SelectField';
export {
  StateField,
  MultiStateField,
  PersonTypeField,
  type StateFieldProps,
  type MultiStateFieldProps,
  type PersonTypeFieldProps,
} from './components/DomainFields/DomainFields';
export { CheckboxField, type CheckboxFieldProps } from './components/CheckboxField/CheckboxField';
export { ChoiceGroup, type ChoiceGroupProps } from './components/ChoiceGroup/ChoiceGroup';
export { Rating, type RatingProps } from './components/Rating/Rating';
export { VideoPlayer, formatVideoTime, vimeoPlayerUrl, type VideoPlayerProps, type VideoSource, type VideoTrack } from './components/VideoPlayer/VideoPlayer';
export { CourseCard, type CourseCardProps } from './components/Course/CourseCard';
export { LessonList, type LessonListProps, type Lesson, type LessonAction, type LessonModule } from './components/Course/LessonList';
export { QaList, type QaListProps, type QaQuestion, type QaAnswer, type QaAuthor, type QaAttachment } from './components/QaList/QaList';
export { PermissionMatrix, type PermissionMatrixProps, type PermissionRole, type PermissionGroup, type Permission, type PermissionValue } from './components/PermissionMatrix/PermissionMatrix';
export { FilterBar, type FilterBarProps, type AppliedFilter } from './components/FilterBar/FilterBar';
export { Picklist, type PicklistProps } from './components/Picklist/Picklist';
export { SearchField, type SearchFieldProps } from './components/SearchField/SearchField';
export { CityField, type CityFieldProps, type City } from './components/SearchField/CityField';
export { useAsyncSearch, SEARCH_DELAY_MS, type AsyncSearchOptions } from './utils/useAsyncSearch';

// Dados
export { Table, fieldValue, type TableProps, type Column, type Sort } from './components/Table/Table';
export { Pagination, type PaginationProps } from './components/Pagination/Pagination';
export { List, ListItem, type ListProps, type ListItemProps, type ListItemColor } from './components/List/List';
export { CardList, type CardListProps } from './components/CardList/CardList';
export { Stat, StatGroup, type StatProps } from './components/Stat/Stat';
export { Details, type DetailsProps } from './components/Details/Details';
export { Status, type StatusProps } from './components/Status/Status';
export { Chip, type ChipProps } from './components/Chip/Chip';
export { Badge, WithBadge, type BadgeProps, type WithBadgeProps, type BadgeColor } from './components/Badge/Badge';
export { Avatar, type AvatarProps } from './components/Avatar/Avatar';
export {
  Money,
  AmountsProvider,
  HideAmountsButton,
  useHiddenAmounts,
  type MoneyProps,
  type AmountsProviderProps,
  type HideAmountsButtonProps,
} from './components/Money/Money';
export { PeriodNavigator, PERIOD_SHORTCUTS, type PeriodNavigatorProps, type PeriodShortcut } from './components/PeriodNavigator/PeriodNavigator';
export { ContextSwitcher, type ContextSwitcherProps, type ContextOption } from './components/ContextSwitcher/ContextSwitcher';
export { AvatarGroup, type AvatarGroupProps, type AvatarPerson } from './components/Avatar/AvatarGroup';
export { LicensePlate, type LicensePlateProps } from './components/LicensePlate/LicensePlate';
export { Quote, type QuoteProps, type QuoteColor } from './components/Quote/Quote';
export {
  Image,
  Figure,
  type ImageProps,
  type FigureProps,
  type ImageCorners,
  type ImageAlign,
} from './components/Image/Image';

// Feedback
export { Alert, type AlertProps, type AlertColor, type AlertAppearance } from './components/Alert/Alert';
export { Dialog, type DialogProps, type DialogSize, type DialogAnimation } from './components/Dialog/Dialog';
export { CloseButton, type CloseButtonProps } from './components/CloseButton/CloseButton';
export { EmptyState, type EmptyStateProps } from './components/EmptyState/EmptyState';
export { Skeleton, type SkeletonProps } from './components/Skeleton/Skeleton';
export { Loading, type LoadingProps } from './components/Loading/Loading';
export { Spinner, type SpinnerProps, type SpinnerColor } from './components/Spinner/Spinner';
export { Progress, type ProgressProps, type ProgressColor, type ProgressSegment } from './components/Progress/Progress';

// Public website
export {
  SiteShell,
  SiteFooter,
  type SiteShellProps,
  type SiteNavItem,
  type SiteFooterProps,
  type FooterColumn,
  type FooterLink,
} from './components/Site/SiteShell';
export { SiteSection, type SiteSectionProps } from './components/Site/SiteSection';
export { HeroSection, type HeroSectionProps } from './components/Site/HeroSection';
export { SearchInput, type SearchInputProps } from './components/Site/SearchInput';
export { SectionHeader, type SectionHeaderProps } from './components/Site/SectionHeader';
export { ContentCard, type ContentCardProps } from './components/Site/ContentCard';
export { NumberedList, type NumberedListProps, type NumberedListItem } from './components/Site/NumberedList';
export { PillFilter, type PillFilterProps, type PillFilterOption } from './components/Site/PillFilter';
export { FeatureCard, type FeatureCardProps } from './components/Site/FeatureCard';
export { StatsBar, type StatsBarProps, type SiteStat } from './components/Site/StatsBar';
export { TestimonialCard, type TestimonialCardProps } from './components/Site/TestimonialCard';
export { PricingCard, type PricingCardProps } from './components/Site/PricingCard';
export { CtaBanner, type CtaBannerProps } from './components/Site/CtaBanner';
export { ArticleContent, type ArticleContentProps } from './components/Site/ArticleContent';
export { Newsletter, type NewsletterProps } from './components/Site/Newsletter';
export { TableOfContents, type TableOfContentsProps, type TocItem } from './components/Site/TableOfContents';

// Calendar
export {
  Calendar,
  type CalendarProps,
  type CalendarEvent,
  type EventColor,
  type CalendarView,
  type CalendarPeriod,
  type EventChange,
  type CalendarDraft,
  type TimeRange,
} from './components/Calendar/Calendar';
export { MiniCalendar, type MiniCalendarProps } from './components/Calendar/MiniCalendar';
export { expandRecurrence, type RecurrenceRule } from './components/Calendar/recurrence';

// Charts
export { LineChart, type LineChartProps } from './components/Chart/LineChart';
export { BarChart, type BarChartProps } from './components/Chart/BarChart';
export { ComboChart, type ComboChartProps } from './components/Chart/ComboChart';
export { ScatterChart, type ScatterChartProps } from './components/Chart/ScatterChart';
export { DonutChart, type DonutChartProps } from './components/Chart/DonutChart';
export { Heatmap, type HeatmapProps, type HeatmapCell } from './components/Chart/Heatmap';
export { Sparkline, type SparklineProps } from './components/Chart/Sparkline';
export { linearRegression, type LinearRegression } from './components/Chart/scales';
export type {
  ChartValue,
  ChartSeries,
  ChartAxis,
  ChartXAxis,
  ChartReference,
  ChartBand,
  ChartDatum,
  ChartBaseProps,
} from './components/Chart/types';

// Conversa
export { Chat, type ChatProps } from './components/Chat/Chat';
export { Message, type MessageProps, type MessageAuthor, type MessageState } from './components/Message/Message';
export { MessageInput, type MessageInputProps, type MessageAttachment } from './components/MessageInput/MessageInput';
export { ChatList, type ChatListProps, type ChatItem } from './components/ChatList/ChatList';
export { ChatWelcome, type ChatWelcomeProps, type ChatSuggestion } from './components/ChatWelcome/ChatWelcome';
export { CodeBlock, type CodeBlockProps } from './components/CodeBlock/CodeBlock';
export { setCodeHighlighter, type CodeHighlighter } from './components/CodeBlock/highlight';
export { ChatWidget, type ChatWidgetProps } from './components/ChatWidget/ChatWidget';
export { Sources, type SourcesProps, type SourceItem } from './components/Sources/Sources';

// Arquivos
export { FileViewer, type FileViewerProps } from './components/File/FileViewer';
export { FileDialog, type FileDialogProps } from './components/File/FileDialog';
export { AttachmentField, type AttachmentFieldProps, type AttachmentFieldRef } from './components/File/AttachmentField';
export { Photo, type PhotoProps, type PhotoInput } from './components/File/Photo';
