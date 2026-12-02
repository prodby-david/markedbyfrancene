import { ArrowLeft, ArrowRight } from 'lucide-react';
import { cn } from '../../../lib/cn';
import { PortalButton, PortalButtonLink } from '../../../components/ui/PortalButton';
import { PortalPageHeader } from '../../../components/ui/PortalPageHeader';
import { BookDateSlotStep } from '../components/book/BookDateSlotStep';
import { BookLocationAddonsStep } from '../components/book/BookLocationAddonsStep';
import { BookReviewStep } from '../components/book/BookReviewStep';
import { BookServiceStep } from '../components/book/BookServiceStep';
import { BookSummaryPanel } from '../components/book/BookSummaryPanel';
import { clientBookingSteps } from '../data/clientNavigation';
import { useClientBookingBuilder } from '../hooks/useClientBookingBuilder';

export function ClientBookPage() {
  const builder = useClientBookingBuilder();

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Book a session"
        description="Pick your package, enter your service address and add-ons, and reserve an open Asia/Manila slot."
        actions={
          <PortalButtonLink to="/bookings" variant="secondary" size="sm">
            Back to bookings
          </PortalButtonLink>
        }
      />

      <nav
        aria-label="Booking builder steps"
        className="overflow-hidden rounded-lg border border-border-warm bg-cream"
      >
        <ol className="grid grid-cols-2 divide-y divide-border-warm sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {clientBookingSteps.map((step, idx) => {
            const active = idx === builder.stepIndex;
            const completed = idx < builder.stepIndex;
            const clickable = idx <= builder.stepIndex;
            return (
              <li key={step.key}>
                <button
                  type="button"
                  disabled={!clickable}
                  aria-current={active ? 'step' : undefined}
                  onClick={() => builder.goToStep(idx)}
                  className={cn(
                    'flex w-full items-center gap-2.5 px-4 py-3 text-left text-xs font-medium transition-colors active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-rosewood disabled:cursor-not-allowed',
                    active && 'bg-sand/70 font-semibold text-espresso',
                    completed && 'bg-cream text-espresso hover:bg-sand/40 cursor-pointer',
                    !active && !completed && 'bg-cream text-taupe/70',
                  )}
                >
                  <span
                    className={cn(
                      'inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums',
                      active
                        ? 'bg-espresso text-cream'
                        : completed
                          ? 'bg-rosewood text-cream'
                          : 'bg-sand text-taupe',
                    )}
                  >
                    {idx + 1}
                  </span>
                  <span className="truncate">{step.shortLabel}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-5 lg:col-span-8">
          {builder.currentStepKey === 'service' && (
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

          {builder.currentStepKey === 'addons' && builder.effectiveService && (
            <BookLocationAddonsStep
              availableAddons={builder.availableAddons}
              addonQuantities={builder.addonQuantities}
              serviceAddress={builder.serviceAddress}
              onSetAddonQuantity={builder.setAddonQuantity}
              onSetServiceAddress={builder.setServiceAddress}
            />
          )}

          {builder.currentStepKey === 'schedule' && (
            <BookDateSlotStep
              monthLabel={builder.calendar.monthLabel}
              cells={builder.calendar.cells}
              selectedDate={builder.calendar.selectedIsoDate}
              selectedSlotUtc={builder.selectedSlotUtc}
              slots={builder.slots}
              slotsLoading={builder.slotsLoading}
              slotsError={builder.slotsError}
              onPrevMonth={builder.calendar.goPreviousMonth}
              onNextMonth={builder.calendar.goNextMonth}
              onSelectDate={builder.handleSelectDate}
              onSelectSlot={builder.setSelectedSlotUtc}
              onRetrySlots={() => {
                void builder.refetchSlots();
              }}
            />
          )}

          {builder.currentStepKey === 'review' &&
            builder.effectiveService &&
            builder.calendar.selectedIsoDate &&
            builder.selectedSlotUtc && (
              <BookReviewStep
                service={builder.effectiveService}
                availableAddons={builder.availableAddons}
                addonQuantities={builder.addonQuantities}
                serviceAddress={builder.serviceAddress}
                selectedDate={builder.calendar.selectedIsoDate}
                selectedSlotUtc={builder.selectedSlotUtc}
                estimate={builder.estimate}
                couponCode={builder.couponCode}
                clientNotes={builder.clientNotes}
                activeCoupon={builder.activeCoupon}
                isSubmitting={builder.isSubmitting}
                onSetCouponCode={builder.setCouponCode}
                onSetClientNotes={builder.setClientNotes}
                onSubmitBooking={builder.submitBooking}
              />
            )}

          {!builder.servicesLoading &&
            !builder.servicesError &&
            builder.effectiveService && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                {builder.stepIndex > 0 ? (
                  <PortalButton
                    variant="secondary"
                    size="md"
                    disabled={builder.isSubmitting}
                    onClick={builder.goPreviousStep}
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Previous step</span>
                  </PortalButton>
                ) : (
                  <span />
                )}

                {builder.stepIndex < clientBookingSteps.length - 1 && (
                  <PortalButton
                    variant="primary"
                    size="md"
                    onClick={builder.goNextStep}
                  >
                    <span>Continue</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </PortalButton>
                )}
              </div>
            )}
        </div>

        <div className="min-w-0 lg:col-span-4">
          <BookSummaryPanel
            service={builder.effectiveService}
            selectedDate={builder.calendar.selectedIsoDate}
            selectedSlotUtc={builder.selectedSlotUtc}
            estimate={builder.estimate}
            couponCode={builder.couponCode}
          />
        </div>
      </div>
    </div>
  );
}
