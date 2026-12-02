import { CalendarDays } from 'lucide-react';
import { PortalButtonLink } from '../../../components/ui/PortalButton';
import { PortalEmptyState } from '../../../components/ui/PortalEmptyState';
import { cn } from '../../../lib/cn';
import { formatManilaStartTime } from '../../../lib/datetime';
import type { BookingStatus } from '../../../types/booking.types';
import type { ArtistWeekRunSheetProps } from '../types/adminFeature.types';

function getCompactSessionDotClass(status: BookingStatus): string {
  switch (status) {
    case 'pending_verification':
      return 'bg-rosewood';
    case 'pending_deposit':
      return 'bg-champagne';
    default:
      return 'bg-espresso';
  }
}

export function ArtistWeekRunSheet({
  days,
  hasConfiguredSchedule = false,
  isError = false,
  onRetry,
  onInspectBooking,
}: ArtistWeekRunSheetProps) {
  const hasAnySessions = days.some((day) => day.sessions.length > 0);

  return (
    <section
      aria-label="Next seven days schedule"
      className="overflow-hidden rounded-lg border border-border-warm/85 bg-cream"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-warm/75 bg-cream px-4 py-3 sm:px-5">
        <div>
          <h2 className="font-sans text-[0.9375rem] font-semibold leading-[1.3] tracking-[-0.015em] text-espresso">
            Seven-day schedule
          </h2>
          <p className="mt-0.5 text-xs text-taupe">
            Bookings and open windows (PHT).
          </p>
        </div>
        <PortalButtonLink to="/admin/schedule" variant="quiet" size="sm">
          Edit hours
        </PortalButtonLink>
      </div>

      {isError ? (
        <PortalEmptyState
          compact
          framed={false}
          icon={<CalendarDays className="h-4 w-4" aria-hidden="true" />}
          title="Can't load your schedule right now"
          description="Check your internet connection and tap Try again."
          actionLabel={onRetry ? 'Try again' : undefined}
          onAction={onRetry}
        />
      ) : !hasConfiguredSchedule && !hasAnySessions ? (
        <PortalEmptyState
          compact
          framed={false}
          icon={<CalendarDays className="h-4 w-4" aria-hidden="true" />}
          title="Your working hours aren't set yet"
          description="Choose the days and times you accept clients so your open hours show up here and on the website."
          actionLabel="Set working hours"
          actionTo="/admin/schedule"
        />
      ) : (
        <ol className="divide-y divide-border-warm/70">
          {days.map((day) => (
            <li
              key={day.isoDate}
              className={cn(
                'grid grid-cols-1 gap-2 px-4 py-3 sm:grid-cols-[8.75rem_minmax(0,1fr)] sm:items-center sm:gap-4 sm:px-5',
                day.isToday && 'bg-sand/30',
              )}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-espresso tabular-nums">
                    {day.dayShort}, {day.dateLabel}
                  </span>
                  {day.isToday && (
                    <span className="rounded-full bg-blush-100 px-2 py-0.5 text-xs font-medium leading-none text-rosewood">
                      Today
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-taupe tabular-nums">
                  {day.hoursLabel}
                </p>
              </div>

              <div className="min-w-0">
                {day.sessions.length > 0 ? (
                  <ul className="flex flex-wrap gap-2">
                    {day.sessions.map((booking) => (
                      <li key={booking.id} className="min-w-0 max-w-full">
                        <button
                          type="button"
                          onClick={() => onInspectBooking(booking)}
                          className="inline-flex max-w-full items-center gap-2 rounded-md border border-border-warm/85 bg-sand/35 px-2.5 py-1.5 text-left text-xs transition-colors hover:border-espresso/35 hover:bg-sand/70 active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood cursor-pointer"
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              'h-1.5 w-1.5 shrink-0 rounded-full',
                              getCompactSessionDotClass(booking.status),
                            )}
                          />
                          <span className="shrink-0 font-semibold text-espresso tabular-nums">
                            {formatManilaStartTime(booking.start_at)}
                          </span>
                          <span className="truncate font-medium text-espresso">
                            {booking.client_name}
                          </span>
                          <span className="hidden truncate text-taupe sm:inline">
                            ({booking.service_name_snapshot})
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : day.isClosed ? (
                  <p className="text-xs text-taupe">
                    {day.overrideReason ?? 'Closed'}
                  </p>
                ) : !hasConfiguredSchedule ? (
                  <p className="text-xs text-taupe">Weekly hours not configured</p>
                ) : (
                  <p className="text-xs text-taupe">Open for bookings</p>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
