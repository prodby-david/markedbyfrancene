import { ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { Transition, Variants } from 'motion/react';
import { ButtonLink } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { SelectField } from '../../../components/ui/SelectField';
import { Skeleton } from '../../../components/ui/Skeleton';
import { cn } from '../../../lib/cn';
import {
  formatManilaShortDay,
  formatManilaStartTime,
  SHORT_WEEKDAYS,
} from '../../../lib/datetime';
import {
  editorialEase,
  quickTransition,
  subtleButtonHover,
  subtleButtonTap,
} from '../../../lib/motion';
import { useAvailabilityChecker } from '../hooks/useAvailabilityChecker';

const sharedPillTransition: Transition = {
  duration: 0.24,
  ease: editorialEase,
};

const calendarMonthVariants: Variants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? 14 : -14,
  }),
  center: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.24, ease: editorialEase },
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? -14 : 14,
    transition: { duration: 0.16, ease: editorialEase },
  }),
};

export function AvailabilityCalendar() {
  const {
    activeServices,
    effectiveService,
    servicesLoading,
    servicesError,
    refetchServices,
    selectService,
    monthKey,
    monthDirection,
    monthLabel,
    cells,
    selectedIsoDate,
    setSelectedIsoDate,
    goPreviousMonth,
    goNextMonth,
    slots,
    slotsLoading,
    slotsError,
    refetchSlots,
  } = useAvailabilityChecker();

  if (servicesError) {
    return (
      <div className="lg:sticky lg:top-28 lg:col-span-5">
        <EmptyState
          compact
          title="Unable to load services"
          description="We could not retrieve makeup services to check live availability right now."
          actionLabel="Retry"
          onAction={refetchServices}
        />
      </div>
    );
  }

  if (servicesLoading) {
    return (
      <div className="space-y-4 lg:sticky lg:top-28 lg:col-span-5">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  if (activeServices.length === 0) {
    return (
      <div className="lg:sticky lg:top-28 lg:col-span-5">
        <EmptyState
          compact
          title="Availability schedule is not open yet"
          description="Live date and time slots will appear here as soon as services are published."
        />
      </div>
    );
  }

  return (
    <div className="lg:sticky lg:top-28 lg:col-span-5">
      <div className="space-y-3 border-b border-border-warm pb-5">
        <SelectField
          id="availability-service"
          label="Service package"
          value={effectiveService ? effectiveService.id : ''}
          onChange={(event) => selectService(event.target.value)}
        >
          {activeServices.map((service) => (
            <option key={service.id} value={service.id}>
              {service.name}
            </option>
          ))}
        </SelectField>

        <p className="text-xs font-medium text-taupe">
          Home / on-location service · All schedules in Asia/Manila (PHT)
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between border-b border-border-warm pb-4">
        <div className="overflow-hidden">
          <AnimatePresence mode="wait" custom={monthDirection} initial={false}>
            <motion.h2
              key={monthKey}
              custom={monthDirection}
              variants={calendarMonthVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="font-display text-2xl font-semibold tracking-tight text-espresso"
            >
              {monthLabel}
            </motion.h2>
          </AnimatePresence>
        </div>
        <div className="inline-flex items-center gap-1.5">
          <motion.button
            type="button"
            whileHover={subtleButtonHover}
            whileTap={subtleButtonTap}
            transition={quickTransition}
            onClick={goPreviousMonth}
            aria-label="Previous month"
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-border-warm bg-cream text-espresso transition-colors hover:border-rosewood hover:bg-blush-100 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </motion.button>
          <motion.button
            type="button"
            whileHover={subtleButtonHover}
            whileTap={subtleButtonTap}
            transition={quickTransition}
            onClick={goNextMonth}
            aria-label="Next month"
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-border-warm bg-cream text-espresso transition-colors hover:border-rosewood hover:bg-blush-100 cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </motion.button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1 text-center text-xs font-semibold uppercase tracking-wider text-taupe">
        {SHORT_WEEKDAYS.map((day) => (
          <div key={day} className="py-1.5">
            {day}
          </div>
        ))}
      </div>

      <div className="overflow-hidden">
        <AnimatePresence mode="wait" custom={monthDirection} initial={false}>
          <motion.div
            key={monthKey}
            custom={monthDirection}
            variants={calendarMonthVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="mt-1 grid grid-cols-7 gap-1"
          >
            {cells.map((cell) => {
              const isSelected = cell.isoDate === selectedIsoDate;
              const interactive = cell.isCurrentMonth && cell.isSelectable;
              return (
                <motion.button
                  key={cell.isoDate}
                  type="button"
                  disabled={!interactive}
                  whileTap={interactive ? { scale: 0.94 } : undefined}
                  transition={quickTransition}
                  onClick={() => setSelectedIsoDate(cell.isoDate)}
                  aria-pressed={isSelected}
                  className={cn(
                    'relative flex h-11 flex-col items-center justify-center rounded-md text-sm tabular-nums transition-colors',
                    !cell.isCurrentMonth &&
                      'bg-transparent text-taupe/40 cursor-default',
                    cell.isCurrentMonth &&
                      !cell.isSelectable &&
                      'bg-sand/70 text-taupe/70 line-through cursor-not-allowed',
                    interactive &&
                      !isSelected &&
                      'bg-transparent font-medium text-espresso hover:bg-blush-100 hover:text-rosewood cursor-pointer',
                    isSelected && 'font-semibold text-cream cursor-pointer',
                  )}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="availability-selected-day"
                      transition={sharedPillTransition}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-md bg-rosewood"
                    />
                  )}
                  <span className="relative z-10">{cell.dayNumber}</span>
                </motion.button>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-6 border-t border-border-warm pt-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-espresso">
            <Clock className="h-4 w-4 text-rosewood" aria-hidden="true" />
            <span>
              {selectedIsoDate
                ? `Open times for ${formatManilaShortDay(selectedIsoDate)}`
                : 'Open times (Asia/Manila)'}
            </span>
          </h3>
        </div>

        {!selectedIsoDate ? (
          <EmptyState
            compact
            title="Select a date to view slots"
            description="Choose any upcoming Asia/Manila date on the calendar to check live open times."
          />
        ) : slotsError ? (
          <EmptyState
            compact
            title="Unable to load open slots"
            description="We could not check live availability for this date right now."
            actionLabel="Retry"
            onAction={refetchSlots}
          />
        ) : slotsLoading ? (
          <div className="grid grid-cols-2 gap-2">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-10 w-full" />
            ))}
          </div>
        ) : slots.length === 0 ? (
          <EmptyState
            compact
            title="No open slots on this date"
            description="Try another date or service to check remaining Asia/Manila availability."
          />
        ) : (
          <div className="space-y-4">
            <ul className="grid grid-cols-2 gap-2">
              {slots.map((slot) => {
                const displayTime = slot.start_at_utc
                  ? formatManilaStartTime(slot.start_at_utc)
                  : slot.start_at_manila;
                return (
                  <li
                    key={slot.start_at_utc || slot.start_at_manila}
                    className="rounded-md border border-border-warm bg-sand/45 px-3 py-2 text-center text-sm font-medium text-espresso tabular-nums"
                  >
                    {displayTime}
                  </li>
                );
              })}
            </ul>
            <ButtonLink to="/login" variant="primary" size="md" fullWidth>
              Reserve this session
            </ButtonLink>
          </div>
        )}
      </div>
    </div>
  );
}
