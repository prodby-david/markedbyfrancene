import type { PaginationMeta } from '../../../shared/types/api.types';
import type { DepositPaymentInstructions } from '../../../shared/types/booking.types';
import type {
  ClientBooking,
  ClientBookingStatusBucket,
} from '../../../shared/types/client.types';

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
  meta?: PaginationMeta;
  isFetching?: boolean;
  onPageChange?: (page: number) => void;
  activeTab: ClientBookingStatusBucket;
  counts: Record<ClientBookingStatusBucket, number>;
  onTabChange: (tab: ClientBookingStatusBucket) => void;
  onOpenBooking: (bookingId: string) => void;
}

export interface ClientBookingsLedgerItemsProps {
  bookings: ClientBooking[];
  onOpenBooking: (bookingId: string) => void;
}

export type BookingDossierModalKey = 'deposit' | 'inspo' | 'cancel';

export interface BookingDossierHeaderProps {
  booking: ClientBooking;
  showDetailRouteLink?: boolean;
}

export interface BookingDossierPriceSummaryProps {
  booking: ClientBooking;
}

export interface DepositProofPanelProps {
  booking: ClientBooking;
  isMutating: boolean;
  isModalOpen: boolean;
  onOpenModal: () => void;
  onCloseModal: () => void;
  onUploadProof: (input: {
    file: File;
    paymentReference: string;
  }) => Promise<void>;
  onOpenReceipt: () => Promise<void>;
}

export interface DepositProofUploadModalProps {
  bookingId: string;
  depositPayment?: DepositPaymentInstructions | null;
  isOpen: boolean;
  isMutating: boolean;
  onClose: () => void;
  onUploadProof: (input: {
    file: File;
    paymentReference: string;
  }) => Promise<void>;
}

export interface BookingInspoPanelProps {
  booking: ClientBooking;
  isMutating: boolean;
  isModalOpen: boolean;
  onOpenModal: () => void;
  onCloseModal: () => void;
  onAttachInspo: (input: { file: File; caption: string | null }) => Promise<void>;
  onDeleteInspo: (mediaId: string) => Promise<void>;
}

export interface BookingInspoUploadModalProps {
  bookingId: string;
  currentInspoCount: number;
  isOpen: boolean;
  isMutating: boolean;
  onClose: () => void;
  onAttachInspo: (input: { file: File; caption: string | null }) => Promise<void>;
}

export type BookingManagePanelMode = 'idle' | 'cancel';

export interface BookingManagePanelProps {
  booking: ClientBooking;
  isMutating: boolean;
  panelMode: BookingManagePanelMode;
  onChangeMode: (mode: BookingManagePanelMode) => void;
  onCancel: (reason: string | null) => Promise<void>;
}

export interface BookingCancelModalProps {
  bookingId: string;
  isOpen: boolean;
  isMutating: boolean;
  cancelReason: string;
  onChangeReason: (reason: string) => void;
  onClose: () => void;
  onConfirmCancel: () => Promise<void>;
}

export interface HoldCountdownBannerProps {
  holdExpiresAt: string | null;
  variant: 'dossier' | 'priority';
}

export interface BookingDossierPanelProps {
  booking: ClientBooking;
  showDetailRouteLink?: boolean;
  onNestedModalOpenChange?: (isOpen: boolean) => void;
}

export interface BookingDetailDrawerProps {
  booking: ClientBooking | null;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onClose: () => void;
}

export interface BookingDossierSkeletonProps {
  showDetailRouteLink?: boolean;
}

export interface UseValidatedFileInputOptions {
  validate: (file: File) => string | null;
  onValidFileChange?: (file: File | null) => void;
}
