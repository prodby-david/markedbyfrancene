import type { BookingStatus, LoyaltyCoupon } from '../../../types/booking.types';
import type {
  AvailabilityDayCell,
  AvailabilitySlot,
  Service,
  ServiceAddon,
} from '../../../types/catalog.types';
import type {
  ClientBooking,
  ClientBookingStatusBucket,
  ClientLoyaltyPayload,
} from '../../../types/client.types';

type ClientNavIconKey = 'bookings' | 'book' | 'loyalty' | 'profile';

export interface ClientNavIconProps {
  icon: ClientNavIconKey;
  className?: string;
}

export interface ClientNavItem {
  label: string;
  shortLabel: string;
  to: string;
  icon: ClientNavIconKey;
  end?: boolean;
}

export interface ClientTopBarProps {
  actionNeededCount: number;
}

export interface ClientMobileBottomNavProps {
  actionNeededCount: number;
}

export interface ClientStatusBadgeProps {
  status: BookingStatus;
}

export interface ClientBookingsTabOption {
  value: ClientBookingStatusBucket;
  label: string;
}

export interface NextAppointmentDossierProps {
  booking: ClientBooking | null;
  onOpenBooking: (bookingId: string) => void;
}

export interface ClientBookingsLedgerProps {
  bookings: ClientBooking[];
  activeTab: ClientBookingStatusBucket;
  counts: Record<ClientBookingStatusBucket, number>;
  onTabChange: (tab: ClientBookingStatusBucket) => void;
  onOpenBooking: (bookingId: string) => void;
}

export interface ClientLoyaltySummaryCardProps {
  loyalty: ClientLoyaltyPayload | undefined;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

export interface DepositProofPanelProps {
  booking: ClientBooking;
  isMutating: boolean;
  onUploadProof: (input: {
    file: File;
    paymentReference: string;
  }) => Promise<void>;
  onOpenReceipt: () => Promise<void>;
}

export interface BookingInspoPanelProps {
  booking: ClientBooking;
  isMutating: boolean;
  onAttachInspo: (input: { file: File; caption: string | null }) => Promise<void>;
  onDeleteInspo: (mediaId: string) => Promise<void>;
}

export type BookingManagePanelMode = 'idle' | 'reschedule' | 'cancel';

export interface BookingManagePanelProps {
  booking: ClientBooking;
  isMutating: boolean;
  onReschedule: (startAtUtc: string) => Promise<void>;
  onCancel: (reason: string | null) => Promise<void>;
}

export interface BookingReviewPanelProps {
  booking: ClientBooking;
  isMutating: boolean;
  onSubmitReview: (input: { rating: number; comment: string }) => Promise<void>;
}

export interface BookingDossierPanelProps {
  booking: ClientBooking;
  showDetailRouteLink?: boolean;
}

export interface BookingDetailDrawerProps {
  booking: ClientBooking | null;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onClose: () => void;
}

export type ClientBookingStepKey = 'service' | 'addons' | 'schedule' | 'review';

export interface ClientBookingStepMeta {
  key: ClientBookingStepKey;
  label: string;
  shortLabel: string;
}

export interface BookingPriceEstimate {
  baseCentavos: number;
  addonsCentavos: number;
  estimatedTotalCentavos: number;
  requiredDepositCentavos: number;
  totalDurationMinutes: number;
}

export interface BookServiceStepProps {
  services: Service[];
  selectedServiceId: string | null;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onSelectService: (service: Service) => void;
}

export interface BookLocationAddonsStepProps {
  availableAddons: ServiceAddon[];
  addonQuantities: Record<string, number>;
  serviceAddress: string;
  onSetAddonQuantity: (addonId: string, quantity: number) => void;
  onSetServiceAddress: (address: string) => void;
}

export interface BookDateSlotStepProps {
  monthLabel: string;
  cells: AvailabilityDayCell[];
  selectedDate: string | null;
  selectedSlotUtc: string | null;
  slots: AvailabilitySlot[];
  slotsLoading: boolean;
  slotsError: boolean;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onSelectDate: (isoDate: string) => void;
  onSelectSlot: (slotUtc: string) => void;
  onRetrySlots: () => void;
}

export interface BookReviewStepProps {
  service: Service;
  availableAddons: ServiceAddon[];
  addonQuantities: Record<string, number>;
  serviceAddress: string;
  selectedDate: string;
  selectedSlotUtc: string;
  estimate: BookingPriceEstimate;
  couponCode: string;
  clientNotes: string;
  activeCoupon: LoyaltyCoupon | null;
  isSubmitting: boolean;
  onSetCouponCode: (code: string) => void;
  onSetClientNotes: (notes: string) => void;
  onSubmitBooking: () => Promise<void>;
}

export interface BookSummaryPanelProps {
  service: Service | null;
  selectedDate: string | null;
  selectedSlotUtc: string | null;
  estimate: BookingPriceEstimate;
  couponCode: string;
}

export interface ProfileFormCardProps {
  initialName: string;
  initialEmail: string;
  initialPhone: string;
  hasUser: boolean;
  isSaving: boolean;
  onSaveProfile: (input: { name: string; phone: string }) => Promise<void>;
}
