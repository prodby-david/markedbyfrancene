import type {
  AvailabilityDayCell,
  AvailabilitySlot,
  Service,
  ServiceAddon,
} from '../../../shared/types/catalog.types';
import type { ClientBooking } from '../../../shared/types/client.types';

export type ClientBookingStepKey =
  | 'service'
  | 'addons'
  | 'schedule'
  | 'review'
  | 'payment';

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

export interface BookStepIndicatorProps {
  stepIndex: number;
  lockedStepIndex?: boolean;
  onSelectStep: (index: number) => void;
}

export interface BookServiceStepProps {
  services: Service[];
  selectedServiceId: string | null;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onSelectService: (service: Service) => void;
}

export interface BookLocationFareSectionProps {
  serviceAddress: string;
  oneWayFareInput: string;
  fareInputError?: string;
  estimatedOneWayFareCentavos: number | null;
  onSetServiceAddress: (address: string) => void;
  onSetOneWayFareInput: (value: string) => void;
}

export interface BookAddonsPickerSectionProps {
  availableAddons: ServiceAddon[];
  addonQuantities: Record<string, number>;
  onSetAddonQuantity: (addonId: string, quantity: number) => void;
}

export interface BookLocationAddonsStepProps
  extends BookLocationFareSectionProps,
    BookAddonsPickerSectionProps {}

export interface BookDateSlotStepProps {
  monthLabel: string;
  cells: AvailabilityDayCell[];
  selectedDate: string | null;
  selectedSlotUtc: string | null;
  calendarLoading: boolean;
  calendarError: boolean;
  slots: AvailabilitySlot[];
  slotsLoading: boolean;
  slotsError: boolean;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onSelectDate: (isoDate: string) => void;
  onSelectSlot: (slotUtc: string) => void;
  onRetryCalendar: () => void;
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
  estimatedOneWayFareCentavos: number | null;
  clientNotes: string;
  isSubmitting: boolean;
  onSetClientNotes: (notes: string) => void;
  onSubmitBooking: () => Promise<void>;
}

export interface BookPaymentStepProps {
  booking: ClientBooking;
  isSubmittingDeposit: boolean;
  isCancellingHold: boolean;
  onSubmitDeposit: (input: {
    file: File;
    paymentReference: string;
  }) => Promise<void>;
  onCancelHold: () => Promise<void>;
  onPickDifferentSlot: () => void;
}

export interface BookSummaryPanelProps {
  service: Service | null;
  isLoading?: boolean;
  selectedDate: string | null;
  selectedSlotUtc: string | null;
  estimate: BookingPriceEstimate;
  estimatedOneWayFareCentavos: number | null;
}

export interface PortalCalendarGridProps {
  monthLabel: string;
  cells: AvailabilityDayCell[];
  selectedDate: string | null;
  disabled?: boolean;
  isLoading?: boolean;
  isError?: boolean;
  variant?: 'default' | 'compact';
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onSelectDate: (isoDate: string) => void;
  onRetry?: () => void;
}
