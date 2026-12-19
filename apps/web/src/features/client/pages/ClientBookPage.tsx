import { ArrowLeft, ArrowRight, CalendarCheck, Mail } from 'lucide-react';
import { useAuthUser } from '../../../shared/hooks/useAuthUser';
import {
  formatManilaShortDay,
  formatManilaStartTime,
} from '../../../shared/lib/datetime';
import { PortalButton, PortalButtonLink } from '../../../shared/ui/PortalButton';
import { PortalEmptyState } from '../../../shared/ui/PortalEmptyState';
import { PortalPageHeader } from '../../../shared/ui/PortalPageHeader';
import { BookDateSlotStep } from '../components/book/BookDateSlotStep';
import { BookLocationAddonsStep } from '../components/book/BookLocationAddonsStep';
import { BookPaymentStep } from '../components/book/BookPaymentStep';
import { BookReviewStep } from '../components/book/BookReviewStep';
import { BookServiceStep } from '../components/book/BookServiceStep';
import { BookStepIndicator } from '../components/book/BookStepIndicator';
import { BookSummaryPanel } from '../components/book/BookSummaryPanel';
import { useClientBookingBuilder } from '../hooks/useClientBookingBuilder';
import { useClientAccountMutations } from '../hooks/useClientUser';

function VerifiedBookingWizard() {
  const builder = useClientBookingBuilder();
  const isCheckoutLocked = Boolean(builder.activeCheckoutBooking);

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Book a session"
        description="Pick your package, enter your service address and add-ons, choose an open slot, and upload your 50% deposit receipt."
        actions={
          <PortalButtonLink to="/bookings" variant="secondary" size="sm">
            Back to bookings
          </PortalButtonLink>
        }
      />

      {!isCheckoutLocked &&
        builder.calendar.selectedIsoDate &&
        builder.selectedSlotUtc &&
        builder.currentStepKey !== 'schedule' &&
        builder.currentStepKey !== 'review' && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-champagne/75 bg-sand/50 px-4 py-2.5 text-xs text-espresso"
          >
            <p className="flex min-w-0 items-start gap-2 tabular-nums">
              <CalendarCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-rosewood"
                aria-hidden="true"
              />
              <span className="min-w-0 break-words">
                Pre-selected slot:{' '}
                <strong className="font-semibold">
                  {formatManilaShortDay(builder.calendar.selectedIsoDate)} at{' '}
                  {formatManilaStartTime(builder.selectedSlotUtc)}
                </strong>{' '}
                — choose your package and address to continue.
              </span>
            </p>
          </div>
        )}

      <BookStepIndicator
        stepIndex={builder.stepIndex}
        lockedStepIndex={isCheckoutLocked}
        onSelectStep={builder.goToStep}
      />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-5 lg:col-span-8">
          {!isCheckoutLocked && builder.currentStepKey === 'service' && (
            <BookServiceStep
              services={builder.activeServices}
              selectedServiceId={builder.effectiveService?.id ?? null}
              isLoading={builder.servicesLoading}
              isError={builder.servicesError}
              onRetry={() => {
                void builder.refetchServices();
              }}
              onSelectService={builder.selectService}
            />
          )}

          {!isCheckoutLocked &&
            builder.currentStepKey === 'addons' &&
            builder.effectiveService && (
              <BookLocationAddonsStep
                availableAddons={builder.availableAddons}
                addonQuantities={builder.addonQuantities}
                serviceAddress={builder.serviceAddress}
                oneWayFareInput={builder.oneWayFareInput}
                fareInputError={builder.fareInputError}
                estimatedOneWayFareCentavos={builder.estimatedOneWayFareCentavos}
                onSetAddonQuantity={builder.setAddonQuantity}
                onSetServiceAddress={builder.setServiceAddress}
                onSetOneWayFareInput={builder.setOneWayFareInput}
              />
            )}

          {!isCheckoutLocked && builder.currentStepKey === 'schedule' && (
            <BookDateSlotStep
              monthLabel={builder.calendar.monthLabel}
              cells={builder.calendar.cells}
              selectedDate={builder.calendar.selectedIsoDate}
              selectedSlotUtc={builder.selectedSlotUtc}
              calendarLoading={builder.calendar.calendarLoading}
              calendarError={builder.calendar.calendarError}
              slots={builder.slots}
              slotsLoading={builder.slotsLoading}
              slotsError={builder.slotsError}
              onPrevMonth={builder.calendar.goPreviousMonth}
              onNextMonth={builder.calendar.goNextMonth}
              onSelectDate={builder.handleSelectDate}
              onSelectSlot={builder.setSelectedSlotUtc}
              onRetryCalendar={builder.calendar.refetchCalendar}
              onRetrySlots={() => {
                void builder.refetchSlots();
              }}
            />
          )}

          {!isCheckoutLocked &&
            builder.currentStepKey === 'review' &&
            builder.effectiveService &&
            (builder.calendar.selectedIsoDate &&
            (builder.selectedSlotUtc || builder.isCreatingHold) ? (
              <BookReviewStep
                service={builder.effectiveService}
                availableAddons={builder.availableAddons}
                addonQuantities={builder.addonQuantities}
                serviceAddress={builder.serviceAddress}
                selectedDate={builder.calendar.selectedIsoDate}
                selectedSlotUtc={builder.selectedSlotUtc ?? ''}
                estimate={builder.estimate}
                estimatedOneWayFareCentavos={builder.estimatedOneWayFareCentavos}
                clientNotes={builder.clientNotes}
                isSubmitting={builder.isCreatingHold}
                onSetClientNotes={builder.setClientNotes}
                onSubmitBooking={builder.createHoldForPayment}
              />
            ) : (
              <section
                aria-label="Selected slot unavailable"
                className="overflow-hidden rounded-lg border border-border-warm bg-cream"
              >
                <PortalEmptyState
                  icon={<CalendarCheck className="h-4 w-4" aria-hidden="true" />}
                  title="Selected slot is no longer available"
                  description="That schedule was claimed or refreshed while reviewing. Pick another open time slot to continue."
                  actionLabel="Pick another time slot"
                  onAction={() => builder.goToStep(2)}
                />
              </section>
            ))}

          {builder.currentStepKey === 'payment' &&
            builder.activeCheckoutBooking && (
              <BookPaymentStep
                booking={builder.activeCheckoutBooking}
                isSubmittingDeposit={builder.isSubmittingDeposit}
                isCancellingHold={builder.isCancellingHold}
                onSubmitDeposit={(payload) =>
                  builder.submitCheckoutDeposit(
                    builder.activeCheckoutBooking!.id,
                    payload,
                  )
                }
                onCancelHold={() =>
                  builder.cancelCheckoutHold(builder.activeCheckoutBooking!.id)
                }
                onPickDifferentSlot={builder.resetCheckoutToSchedule}
              />
            )}

          {!isCheckoutLocked &&
            !builder.servicesLoading &&
            !builder.servicesError &&
            builder.effectiveService && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                {builder.stepIndex > 0 ? (
                  <PortalButton
                    variant="secondary"
                    size="md"
                    disabled={builder.isCreatingHold}
                    onClick={builder.goPreviousStep}
                  >
                    <ArrowLeft
                      className="h-4 w-4 transition-transform duration-150 motion-reduce:transition-none motion-reduce:transform-none group-hover:-translate-x-0.5"
                      aria-hidden="true"
                    />
                    <span>Back</span>
                  </PortalButton>
                ) : (
                  <span />
                )}

                {builder.stepIndex < 3 && (
                  <PortalButton
                    variant="primary"
                    size="md"
                    onClick={builder.goNextStep}
                  >
                    <span>Next</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-150 motion-reduce:transition-none motion-reduce:transform-none group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </PortalButton>
                )}
              </div>
            )}
        </div>

        <div className="min-w-0 lg:col-span-4">
          <BookSummaryPanel
            service={builder.effectiveService}
            isLoading={builder.servicesLoading}
            selectedDate={builder.calendar.selectedIsoDate}
            selectedSlotUtc={builder.selectedSlotUtc}
            estimate={builder.estimate}
            estimatedOneWayFareCentavos={builder.estimatedOneWayFareCentavos}
          />
        </div>
      </div>
    </div>
  );
}

export function ClientBookPage() {
  const { data: user } = useAuthUser();
  const { resendVerificationMutation } = useClientAccountMutations();

  if (user && !user.email_verified_at) {
    return (
      <div className="space-y-6">
        <PortalPageHeader
          title="Book a session"
          description="Verify your email address before reserving a booking."
          actions={
            <PortalButtonLink to="/bookings" variant="secondary" size="sm">
              Back to bookings
            </PortalButtonLink>
          }
        />

        <div
          role="alert"
          className="rounded-lg border border-champagne/80 bg-sand/50 p-6 text-sm text-espresso"
        >
          <div className="flex items-start gap-3">
            <Mail
              className="mt-0.5 h-5 w-5 shrink-0 text-rosewood"
              aria-hidden="true"
            />
            <div className="space-y-3">
              <div>
                <h2 className="font-sans text-base font-semibold text-espresso">
                  Email verification required
                </h2>
                <p className="mt-1 leading-relaxed text-taupe">
                  We sent a verification link to{' '}
                  <strong className="font-medium text-espresso">
                    {user.email}
                  </strong>
                  . Confirm your email address first so we can send your booking
                  and deposit confirmation details.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <PortalButton
                  variant="primary"
                  size="sm"
                  disabled={resendVerificationMutation.isPending}
                  onClick={() => resendVerificationMutation.mutate()}
                >
                  {resendVerificationMutation.isPending
                    ? 'Sending link…'
                    : 'Resend verification link'}
                </PortalButton>
                <PortalButtonLink to="/profile" variant="secondary" size="sm">
                  View profile
                </PortalButtonLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return <VerifiedBookingWizard />;
}
