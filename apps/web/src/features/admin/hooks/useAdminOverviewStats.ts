import { useMemo } from 'react';
import {
  formatManilaFullToday,
  formatManilaIsoDate,
  formatManilaShortDay,
  getManilaTimeGreeting,
} from '../../../lib/datetime';
import type {
  AdminBooking,
  AdminSchedulePayload,
} from '../../../types/admin.types';
import type { ArtistWeekDayRow } from '../types/adminFeature.types';

export function useAdminOverviewStats(
  bookings: AdminBooking[],
  schedule?: AdminSchedulePayload,
) {
  return useMemo(() => {
    const now = new Date();
    const greeting = getManilaTimeGreeting(now);
    const todayIso = formatManilaIsoDate(now);
    const todayLabel = formatManilaFullToday(now);

    const pendingVerification = bookings
      .filter((booking) => booking.status === 'pending_verification')
      .sort(
        (a, b) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
      );

    const pendingDepositsCentavos = pendingVerification.reduce(
      (sum, booking) => sum + booking.deposit_required_centavos,
      0,
    );

    const todaysAgenda = bookings
      .filter(
        (booking) =>
          formatManilaIsoDate(booking.start_at) === todayIso &&
          (booking.status === 'confirmed' ||
            booking.status === 'pending_verification' ||
            booking.status === 'completed'),
      )
      .sort(
        (a, b) =>
          new Date(a.start_at).getTime() - new Date(b.start_at).getTime(),
      );

    const upcomingConfirmed = bookings
      .filter(
        (booking) =>
          booking.status === 'confirmed' &&
          formatManilaIsoDate(booking.start_at) >= todayIso,
      )
      .sort(
        (a, b) =>
          new Date(a.start_at).getTime() - new Date(b.start_at).getTime(),
      );

    const upcomingTotalCentavos = upcomingConfirmed.reduce(
      (sum, booking) => sum + booking.total_centavos,
      0,
    );

    const settledBookings = bookings.filter(
      (booking) =>
        booking.status === 'confirmed' || booking.status === 'completed',
    );
    const confirmedDepositsCentavos = settledBookings.reduce(
      (sum, booking) => sum + booking.deposit_required_centavos,
      0,
    );
    const settledDepositsCount = settledBookings.length;

    const nextSession =
      todaysAgenda.find((booking) => booking.status !== 'completed') ??
      upcomingConfirmed[0] ??
      null;

    const rulesByDay = new Map(
      (schedule?.rules ?? []).map((rule) => [rule.day_of_week, rule]),
    );
    const overridesByDate = new Map(
      (schedule?.overrides ?? []).map((override) => [override.date, override]),
    );
    const hasConfiguredSchedule = (schedule?.rules.length ?? 0) > 0;

    const baseTime = now.getTime();
    const weekRunSheet: ArtistWeekDayRow[] = Array.from(
      { length: 7 },
      (_, offset) => {
        const isoDate = formatManilaIsoDate(
          new Date(baseTime + offset * 86_400_000),
        );
        const sessions = bookings
          .filter(
            (booking) =>
              formatManilaIsoDate(booking.start_at) === isoDate &&
              (booking.status === 'confirmed' ||
                booking.status === 'pending_verification' ||
                booking.status === 'pending_deposit'),
          )
          .sort(
            (a, b) =>
              new Date(a.start_at).getTime() - new Date(b.start_at).getTime(),
          );

        const formatted = formatManilaShortDay(isoDate);
        const [dayShort = '', dateLabel = isoDate] = formatted.split(', ');
        const weekday = new Date(`${isoDate}T04:00:00Z`).getUTCDay() as
          | 0
          | 1
          | 2
          | 3
          | 4
          | 5
          | 6;
        const override = overridesByDate.get(isoDate);
        const rule = rulesByDay.get(weekday);

        let isClosed = false;
        let hoursLabel = 'Hours not set';
        let overrideReason: string | null = null;

        if (override) {
          overrideReason = override.reason;
          if (override.is_closed) {
            isClosed = true;
            hoursLabel = 'Closed';
          } else if (override.start_time && override.end_time) {
            hoursLabel = `${override.start_time} to ${override.end_time}`;
          }
        } else if (rule) {
          if (!rule.is_active) {
            isClosed = true;
            hoursLabel = 'Rest day';
          } else {
            hoursLabel = `${rule.start_time} to ${rule.end_time}`;
          }
        }

        return {
          isoDate,
          dayShort,
          dateLabel,
          isToday: isoDate === todayIso,
          isClosed,
          hoursLabel,
          overrideReason,
          sessions,
        };
      },
    );

    return {
      greeting,
      todayLabel,
      pendingVerification,
      pendingDepositsCentavos,
      todaysAgenda,
      upcomingConfirmed,
      upcomingTotalCentavos,
      confirmedDepositsCentavos,
      settledDepositsCount,
      nextSession,
      weekRunSheet,
      hasConfiguredSchedule,
    };
  }, [bookings, schedule]);
}
