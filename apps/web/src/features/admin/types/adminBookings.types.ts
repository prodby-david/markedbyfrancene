import type {
  AdminBooking,
  RescheduleBookingPayload,
} from '../../../shared/types/admin.types';
import type { BookingStatus } from '../../../shared/types/booking.types';
import type { AdminNavIconKey } from './adminNav.types';

export interface BookingStatusFilterOption {
  value: BookingStatus | 'all';
  label: string;
}

export interface BookingsTableProps {
  bookings: AdminBooking[];
  onInspectBooking: (booking: AdminBooking) => void;
}

export interface AdminQuickJumpModalProps {
  isOpen: boolean;
  pendingVerificationsCount: number;
  onClose: () => void;
  onNavigateRoute: (to: string) => void;
  onInspectBooking: (bookingId: string) => void;
}

export interface QuickJumpResultsListProps {
  normalizedQuery: string;
  matchingRoutes: readonly {
    to: string;
    label: string;
    description: string;
    icon: AdminNavIconKey;
  }[];
  matchingBookings: AdminBooking[];
  totalResults: number;
  boundedIndex: number;
  pendingVerificationsCount: number;
  onHighlight: (index: number) => void;
  onNavigateRoute: (to: string) => void;
  onInspectBooking: (bookingId: string) => void;
}

export type DepositActionMode = 'reupload' | 'decline';

export type BookingDrawerActionMode =
  | 'none'
  | DepositActionMode
  | 'reschedule'
  | 'travel_fee';

export interface BookingDrawerHeaderProps {
  booking: AdminBooking;
  copiedKey: string | null;
  onCopy: (key: string, value: string) => Promise<void>;
  onClose: () => void;
}

export interface BookingDrawerDetailsSectionProps {
  booking: AdminBooking;
  copiedKey: string | null;
  onCopy: (key: string, value: string) => Promise<void>;
}

export interface BookingDrawerPricingSectionProps {
  booking: AdminBooking;
}

export interface BookingDrawerTravelFeeSectionProps {
  booking: AdminBooking;
  isMutating: boolean;
  onEditTravelFee: () => void;
}

export interface BookingDrawerDepositSectionProps {
  booking: AdminBooking;
  copiedKey: string | null;
  onCopy: (key: string, value: string) => Promise<void>;
}

export interface BookingDrawerInspoSectionProps {
  inspoMedia: AdminBooking['inspo_media'];
}

export interface DepositActionModalProps {
  isOpen: boolean;
  mode: DepositActionMode;
  booking: AdminBooking;
  isMutating: boolean;
  onSubmit: (mode: DepositActionMode, reason: string) => Promise<void>;
  onCancel: () => void;
}

export interface AdminRescheduleModalProps {
  isOpen: boolean;
  booking: AdminBooking;
  isMutating: boolean;
  onSubmit: (payload: RescheduleBookingPayload) => Promise<void>;
  onCancel: () => void;
}

export interface TravelFeeConfirmModalProps {
  isOpen: boolean;
  booking: AdminBooking;
  isMutating: boolean;
  onSubmit: (travelFeeCentavos: number) => Promise<void>;
  onCancel: () => void;
}

export interface BookingDrawerFooterProps {
  status: BookingStatus;
  isMutating: boolean;
  onApprove: () => Promise<void>;
  onOutcome: (outcome: 'completed' | 'no_show') => Promise<void>;
  onOpenAction: (mode: BookingDrawerActionMode) => void;
}

export interface BookingVerificationDrawerProps {
  selectedBookingId?: string | null;
  booking: AdminBooking | null;
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  isMutating: boolean;
  onClose: () => void;
  onApproveDeposit: (bookingId: string) => Promise<void>;
  onRequestReupload: (bookingId: string, reason: string) => Promise<void>;
  onDeclineBooking: (bookingId: string, reason: string) => Promise<void>;
  onRescheduleBooking: (
    bookingId: string,
    payload: RescheduleBookingPayload,
  ) => Promise<void>;
  onCompleteBooking: (bookingId: string) => Promise<AdminBooking>;
  onNoShowBooking: (bookingId: string) => Promise<void>;
  onUpdateTravelFee: (
    bookingId: string,
    travelFeeCentavos: number,
  ) => Promise<void>;
}

export interface BookingDrawerBodyProps
  extends Omit<
    BookingVerificationDrawerProps,
    'selectedBookingId' | 'booking' | 'isLoading' | 'isError' | 'onRetry'
  > {
  booking: AdminBooking;
}
