import type { ReactNode } from 'react';
import type {
  AdminBooking,
  AdminReview,
  AvailabilityOverride,
  AvailabilityRule,
  AvailabilityRuleInput,
  ClientLoyaltySummary,
  CompleteBookingResult,
  IssueLoyaltyCouponPayload,
  RescheduleBookingPayload,
  ScheduleConflictBooking,
  UpsertAddonPayload,
  UpsertAvailabilityOverridePayload,
  UpsertPortfolioItemPayload,
  UpsertServicePayload,
} from '../../../types/admin.types';
import type {
  BookingStatus,
  LoyaltyCoupon,
  LoyaltyCouponStatus,
  LoyaltyPolicy,
} from '../../../types/booking.types';
import type {
  PortfolioItem,
  Service,
  ServiceAddon,
} from '../../../types/catalog.types';

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export type AdminNavIconKey =
  | 'overview'
  | 'bookings'
  | 'services'
  | 'schedule'
  | 'portfolio'
  | 'reviews'
  | 'loyalty';

type AdminNavGroupKey = 'operations' | 'catalog' | 'clients';

export interface AdminNavItem {
  label: string;
  shortLabel: string;
  description: string;
  to: string;
  icon: AdminNavIconKey;
  group: AdminNavGroupKey;
  end?: boolean;
}

export interface AdminNavGroup {
  key: AdminNavGroupKey;
  label: string;
  items: readonly AdminNavItem[];
}

export interface AdminRouteMeta {
  groupLabel: string;
  pageTitle: string;
}

export interface AdminNavIconProps {
  icon: AdminNavIconKey;
  className?: string;
}

export interface BookingStatusFilterOption {
  value: BookingStatus | 'all';
  label: string;
}

export type ReviewModerationFilter = 'all' | 'pending' | 'published';

export type LoyaltyTabView = 'clients' | 'coupons';

export type LoyaltyCouponFilter = 'all' | LoyaltyCouponStatus;

export type OverviewQueueTab = 'pending' | 'today' | 'upcoming';

export type PortfolioVisibilityFilter = 'all' | 'published' | 'draft';

export interface ClientMonogramProps {
  name: string;
  size?: 'sm' | 'md';
  className?: string;
}

export interface AdminModalProps {
  isOpen: boolean;
  ariaLabel: string;
  maxWidthClassName?: string;
  align?: 'center' | 'top';
  manageScrollAndEscape?: boolean;
  onClose: () => void;
  children: ReactNode;
}

export interface AdminNoticeProps {
  tone: 'error' | 'success';
  message: string;
  className?: string;
}

interface AdminFilterPillOption<TValue extends string> {
  value: TValue;
  label: string;
}

export interface AdminFilterPillsProps<TValue extends string> {
  ariaLabel: string;
  options: readonly AdminFilterPillOption<TValue>[];
  activeValue: TValue;
  onChange: (value: TValue) => void;
  getCount: (value: TValue) => number;
}

interface AdminStatStripItem {
  label: string;
  value: string | number;
  hint?: string;
  accent?: boolean;
}

export interface AdminStatStripProps {
  ariaLabel: string;
  items: readonly AdminStatStripItem[];
}

export interface AdminNavRailProps {
  pendingVerificationsCount: number;
  unclaimedRewardsCount: number;
  isCollapsed: boolean;
  mobileOpen: boolean;
  isSigningOut: boolean;
  onCloseMobile: () => void;
  onSignOut: () => void;
}

export interface AdminSetupChecklistProps {
  hasServices: boolean;
  hasSchedule: boolean;
  hasPortfolio: boolean;
}

export interface NavGroupsListProps {
  pendingVerificationsCount: number;
  unclaimedRewardsCount: number;
  isCollapsed: boolean;
  variant: 'desktop' | 'mobile';
  onItemClick?: () => void;
}

export interface OverviewOperationsQueueProps {
  pendingVerification: AdminBooking[];
  todaysAgenda: AdminBooking[];
  upcomingConfirmed: AdminBooking[];
  activeTab: OverviewQueueTab;
  onTabChange: (tab: OverviewQueueTab) => void;
  onInspect: (bookingId: string) => void;
}

export interface OverviewNextSessionPanelProps {
  booking: AdminBooking | null;
  onInspect: (bookingId: string) => void;
}

export interface OverviewLoyaltyCardProps {
  clients: ClientLoyaltySummary[];
  requiredCompletedBookings: number;
  isMutating: boolean;
  isError?: boolean;
  onRetry?: () => void;
  onIssueCoupon: (payload: IssueLoyaltyCouponPayload) => Promise<void>;
}

export interface LoyaltySegmentBarProps {
  completed: number;
  threshold: number;
  segmentCount: number;
  label: string;
}

export interface RevokeReasonFormProps {
  inputId: string;
  couponCode: string;
  value: string;
  isMutating: boolean;
  compact?: boolean;
  onChange: (value: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
}

export interface AdminPortfolioCardProps {
  item: PortfolioItem;
  index: number;
  totalCount: number;
  isMutating: boolean;
  isConfirmingDelete: boolean;
  onReorder: (direction: 'up' | 'down') => void;
  onEdit: () => void;
  onTogglePublish: () => void;
  onRequestDelete: () => void;
  onConfirmDelete: () => void;
  onCancelDelete: () => void;
}

export interface ServiceCatalogItemProps {
  service: Service;
  index: number;
  totalCount: number;
  isExpanded: boolean;
  isMutating: boolean;
  onToggleExpand: () => void;
  onReorder: (direction: 'up' | 'down') => void;
  onEditService: () => void;
  onToggleServiceActive: () => void;
  onAddAddon: () => void;
  onEditAddon: (addon: ServiceAddon) => void;
  onToggleAddonActive: (addonId: string) => void;
}

export interface BookingDrawerDetailsSectionProps {
  booking: AdminBooking;
  clientLoyalty?: ClientLoyaltySummary | null;
  loyaltyPolicy?: LoyaltyPolicy | null;
  isMutating: boolean;
  copiedKey: string | null;
  onCopy: (key: string, value: string) => Promise<void>;
  onRedeemActiveCoupon?: () => Promise<void>;
}

export interface BookingDrawerReceiptSectionProps {
  booking: AdminBooking;
  copiedKey: string | null;
  onCopy: (key: string, value: string) => Promise<void>;
}

export interface BookingDrawerActionFormsProps {
  actionMode: BookingDrawerActionMode;
  reasonText: string;
  rescheduleDate: string;
  rescheduleTime: string;
  isMutating: boolean;
  onReasonChange: (value: string) => void;
  onRescheduleDateChange: (value: string) => void;
  onRescheduleTimeChange: (value: string) => void;
  onSubmitReason: () => Promise<void>;
  onSubmitReschedule: () => Promise<void>;
  onCancel: () => void;
}

export interface BookingDrawerFooterProps {
  status: BookingStatus;
  isMutating: boolean;
  onApprove: () => Promise<void>;
  onOutcome: (outcome: 'completed' | 'no_show') => Promise<void>;
  onOpenAction: (mode: BookingDrawerActionMode) => void;
}

export interface AdminUtilityBarProps {
  groupLabel: string;
  pageTitle: string;
  pendingVerificationsCount: number;
  isCollapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapsed: () => void;
  onToggleMobile: () => void;
  onOpenQuickJump: () => void;
}

export interface AdminMobileBottomNavProps {
  pendingVerificationsCount: number;
  unclaimedRewardsCount: number;
  mobileOpen: boolean;
  onOpenMore: () => void;
}

export interface AdminQuickJumpModalProps {
  isOpen: boolean;
  bookings: AdminBooking[];
  pendingVerificationsCount: number;
  unclaimedRewardsCount: number;
  onClose: () => void;
  onNavigateRoute: (to: string) => void;
  onInspectBooking: (bookingId: string) => void;
}

export interface BookingStatusBadgeProps {
  status: BookingStatus;
}

export interface ArtistWeekDayRow {
  isoDate: string;
  dayShort: string;
  dateLabel: string;
  isToday: boolean;
  isClosed: boolean;
  hoursLabel: string;
  overrideReason: string | null;
  sessions: AdminBooking[];
}

export interface ArtistWeekRunSheetProps {
  days: ArtistWeekDayRow[];
  hasConfiguredSchedule?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  onInspectBooking: (booking: AdminBooking) => void;
}

export interface BookingsTableProps {
  bookings: AdminBooking[];
  onInspectBooking: (booking: AdminBooking) => void;
}

export interface BookingVerificationDrawerProps {
  booking: AdminBooking | null;
  clientLoyalty?: ClientLoyaltySummary | null;
  loyaltyPolicy?: LoyaltyPolicy | null;
  isMutating: boolean;
  onClose: () => void;
  onApproveDeposit: (bookingId: string) => Promise<void>;
  onRequestReupload: (bookingId: string, reason: string) => Promise<void>;
  onDeclineBooking: (bookingId: string, reason: string) => Promise<void>;
  onRescheduleBooking: (
    bookingId: string,
    payload: RescheduleBookingPayload,
  ) => Promise<void>;
  onCompleteBooking: (bookingId: string) => Promise<CompleteBookingResult>;
  onNoShowBooking: (bookingId: string) => Promise<void>;
  onRedeemCoupon?: (
    couponId: string,
    bookingReference: string,
  ) => Promise<void>;
}

export interface BookingDrawerBodyProps
  extends Omit<BookingVerificationDrawerProps, 'booking'> {
  booking: AdminBooking;
}

export type BookingDrawerActionMode =
  | 'none'
  | 'reupload'
  | 'decline'
  | 'reschedule';

export interface ServiceEditorModalProps {
  isOpen: boolean;
  initialService: Service | null;
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (payload: UpsertServicePayload, serviceId?: string) => Promise<void>;
}

export interface AddonEditorModalProps {
  isOpen: boolean;
  services: Service[];
  initialAddon: ServiceAddon | null;
  defaultServiceId: string | null;
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (payload: UpsertAddonPayload, addonId?: string) => Promise<void>;
}

export interface WeeklyHoursEditorProps {
  rules: AvailabilityRule[];
  isSaving: boolean;
  onSaveRules: (rules: AvailabilityRuleInput[]) => Promise<void>;
}

export interface DateOverridesManagerProps {
  overrides: AvailabilityOverride[];
  conflicts: ScheduleConflictBooking[];
  isSaving: boolean;
  onDismissConflicts: () => void;
  onSaveOverride: (payload: UpsertAvailabilityOverridePayload) => Promise<void>;
  onDeleteOverride: (overrideId: string) => Promise<void>;
}

export interface PortfolioEditorModalProps {
  isOpen: boolean;
  services: Service[];
  initialItem: PortfolioItem | null;
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (
    payload: UpsertPortfolioItemPayload,
    itemId?: string,
  ) => Promise<void>;
}

export interface ReviewModerationCardProps {
  review: AdminReview;
  isUpdating: boolean;
  onTogglePublish: (reviewId: string, nextPublished: boolean) => void;
}

export interface LoyaltyPolicyFormProps {
  policy: LoyaltyPolicy;
  isSaving: boolean;
  onSavePolicy: (payload: LoyaltyPolicy) => Promise<void>;
}

export interface LoyaltyClientListProps {
  clients: ClientLoyaltySummary[];
  policy: LoyaltyPolicy;
  isMutating: boolean;
  onIssueCoupon: (payload: IssueLoyaltyCouponPayload) => Promise<void>;
}

export interface LoyaltyCouponsTableProps {
  coupons: LoyaltyCoupon[];
  isMutating: boolean;
  onRedeemCoupon: (
    couponId: string,
    bookingReference?: string | null,
  ) => Promise<void>;
  onRevokeCoupon: (couponId: string, reason: string) => Promise<void>;
}
