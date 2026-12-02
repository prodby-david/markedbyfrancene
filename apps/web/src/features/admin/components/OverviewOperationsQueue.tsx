import { CheckCircle2, Inbox } from 'lucide-react';
import { motion } from 'motion/react';
import { PortalButton, PortalButtonLink } from '../../../components/ui/PortalButton';
import { PortalEmptyState } from '../../../components/ui/PortalEmptyState';
import { cn } from '../../../lib/cn';
import { formatPhpFromCentavos } from '../../../lib/currency';
import {
  formatManilaDate,
  formatManilaStartTime,
} from '../../../lib/datetime';
import type {
  OverviewOperationsQueueProps,
  OverviewQueueTab,
} from '../types/adminFeature.types';
import { adminTabPillTransition } from '../utils/adminMotion';
import { BookingStatusBadge } from './BookingStatusBadge';
import { ClientMonogram } from './ClientMonogram';

export function OverviewOperationsQueue({
  pendingVerification,
  todaysAgenda,
  upcomingConfirmed,
  activeTab,
  onTabChange,
  onInspect,
}: OverviewOperationsQueueProps) {
  const tabs: readonly {
    id: OverviewQueueTab;
    label: string;
    count: number;
  }[] = [
    {
      id: 'pending',
      label: 'Pending receipts',
      count: pendingVerification.length,
    },
    { id: 'today', label: "Today's schedule", count: todaysAgenda.length },
    {
      id: 'upcoming',
      label: 'Upcoming confirmed',
      count: upcomingConfirmed.length,
    },
  ];

  const activeBookings =
    activeTab === 'pending'
      ? pendingVerification
      : activeTab === 'today'
        ? todaysAgenda
        : upcomingConfirmed;

  const emptyMessage =
    activeTab === 'pending'
      ? {
          title: 'All caught up',
          detail:
            'There are no payment screenshots waiting for your check right now.',
        }
      : activeTab === 'today'
        ? {
            title: 'No appointments today',
            detail:
              'You have no clients booked for today yet. New bookings for today will show up here.',
          }
        : {
            title: 'No upcoming bookings yet',
            detail:
              'Once you approve a client booking, their upcoming appointment will appear here.',
          };

  return (
    <section
      aria-label="Operations queue"
      className="overflow-hidden rounded-lg border border-border-warm/85 bg-cream"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-warm/75 bg-cream px-4 py-2.5 sm:px-5">
        <div
          role="tablist"
          aria-label="Overview booking queues"
          className="flex flex-1 gap-1 overflow-x-auto pb-0.5 sm:pb-0"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onTabChange(tab.id)}
                className={cn(
                  'relative inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rosewood cursor-pointer',
                  active
                    ? 'text-espresso'
                    : 'text-taupe hover:bg-sand/35 hover:text-espresso',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="admin-overview-queue-tab"
                    transition={adminTabPillTransition}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-md border border-border-warm/85 bg-sand/60"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
                <span
                  className={cn(
                    'relative z-10 rounded-full px-1.5 py-0.5 text-xs leading-none tabular-nums',
                    tab.id === 'pending' && tab.count > 0
                      ? 'bg-blush-100 text-rosewood'
                      : active
                        ? 'bg-cream text-espresso'
                        : 'bg-sand/60 text-taupe',
                  )}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <PortalButtonLink to="/admin/bookings" variant="quiet" size="sm">
          View all
        </PortalButtonLink>
      </div>

      {activeBookings.length === 0 ? (
        <PortalEmptyState
          compact
          framed={false}
          icon={
            activeTab === 'pending' ? (
              <CheckCircle2
                className="h-4 w-4 text-espresso"
                aria-hidden="true"
              />
            ) : (
              <Inbox className="h-4 w-4" aria-hidden="true" />
            )
          }
          title={emptyMessage.title}
          description={emptyMessage.detail}
        />
      ) : (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border-warm/75 bg-cream text-xs font-medium text-taupe">
                  <th scope="col" className="whitespace-nowrap py-2.5 pl-5 pr-3">
                    Client
                  </th>
                  <th scope="col" className="whitespace-nowrap px-3 py-2.5">
                    Service
                  </th>
                  <th scope="col" className="whitespace-nowrap px-3 py-2.5">
                    Schedule (PHT)
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap px-3 py-2.5 text-right"
                  >
                    Deposit
                  </th>
                  <th scope="col" className="whitespace-nowrap px-3 py-2.5">
                    Status
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap py-2.5 pl-3 pr-5 text-right"
                  >
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-warm/70">
                {activeBookings.map((booking) => (
                  <tr
                    key={booking.id}
                    className="transition-colors hover:bg-sand/25"
                  >
                    <td className="py-3 pl-5 pr-3 align-middle">
                      <div className="flex items-center gap-2.5">
                        <ClientMonogram name={booking.client_name} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-espresso">
                            {booking.client_name}
                          </p>
                          <p className="font-mono text-xs text-taupe tabular-nums">
                            {booking.reference_code}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 align-middle">
                      <p className="font-medium text-espresso">
                        {booking.service_name_snapshot}
                      </p>
                      <p className="max-w-56 truncate text-xs text-taupe">
                        {booking.service_address}
                      </p>
                    </td>
                    <td className="px-3 py-3 align-middle text-xs tabular-nums">
                      <p className="font-medium text-espresso">
                        {formatManilaDate(booking.start_at)}
                      </p>
                      <p className="text-taupe">
                        {formatManilaStartTime(booking.start_at)}
                      </p>
                    </td>
                    <td className="px-3 py-3 text-right align-middle text-xs tabular-nums">
                      <p className="font-semibold text-espresso">
                        {formatPhpFromCentavos(
                          booking.deposit_required_centavos,
                        )}
                      </p>
                      <p className="text-taupe">
                        of {formatPhpFromCentavos(booking.total_centavos)}
                      </p>
                    </td>
                    <td className="px-3 py-3 align-middle">
                      <BookingStatusBadge status={booking.status} />
                    </td>
                    <td className="py-3 pl-3 pr-5 text-right align-middle">
                      <PortalButton
                        variant={
                          booking.status === 'pending_verification'
                            ? 'accent'
                            : 'secondary'
                        }
                        size="sm"
                        onClick={() => onInspect(booking.id)}
                      >
                        {booking.status === 'pending_verification'
                          ? 'Review'
                          : 'Inspect'}
                      </PortalButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="divide-y divide-border-warm/70 md:hidden">
            {activeBookings.map((booking) => (
              <li key={booking.id} className="space-y-2.5 px-4 py-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <ClientMonogram name={booking.client_name} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-espresso">
                        {booking.client_name}
                      </p>
                      <p className="font-mono text-xs text-taupe tabular-nums">
                        {booking.reference_code}
                      </p>
                    </div>
                  </div>
                  <BookingStatusBadge status={booking.status} />
                </div>

                <p className="text-xs text-taupe">
                  {booking.service_name_snapshot}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="text-xs tabular-nums">
                    <span className="font-medium text-espresso">
                      {formatManilaDate(booking.start_at)}
                    </span>
                    <span className="ml-2 text-taupe">
                      {formatPhpFromCentavos(booking.deposit_required_centavos)}
                    </span>
                  </div>
                  <PortalButton
                    variant={
                      booking.status === 'pending_verification'
                        ? 'accent'
                        : 'secondary'
                    }
                    size="sm"
                    onClick={() => onInspect(booking.id)}
                  >
                    {booking.status === 'pending_verification'
                      ? 'Review receipt'
                      : 'Inspect'}
                  </PortalButton>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
