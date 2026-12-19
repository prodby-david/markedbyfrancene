<?php

namespace App\Services\Availability;

use App\Enums\BookingStatus;
use App\Exceptions\ConflictException;
use App\Models\AvailabilityOverride;
use App\Models\AvailabilityRule;
use App\Models\Booking;
use App\Models\Service;
use App\Services\Booking\BookingNotificationService;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;
use Illuminate\Validation\ValidationException;

class SlotAvailabilityService
{
    public function __construct(
        private readonly AvailabilityWindowCalculator $calculator,
        private readonly BookingNotificationService $notifications,
    ) {}

    /**
     * @param  array<int, string>  $addonIds
     * @return list<array{
     *     start_at_manila: CarbonImmutable,
     *     start_at_utc: CarbonImmutable,
     *     end_at_manila: CarbonImmutable,
     *     end_at_utc: CarbonImmutable
     * }>
     */
    public function getOpenSlots(
        CarbonImmutable $manilaDate,
        Service $service,
        array $addonIds = [],
    ): array {
        $this->calculator->ensureServiceIsActive($service);

        $config = $this->calculator->scheduleConfig();
        $targetDate = $manilaDate->setTimezone($config['timezone'])->startOfDay();
        $nowManila = CarbonImmutable::now($config['timezone']);
        $today = $nowManila->startOfDay();
        $maxDate = $today->addDays($config['max_horizon_days']);

        if ($targetDate->lt($today) || $targetDate->gt($maxDate)) {
            return [];
        }

        $windows = $this->workingWindowsForDate($targetDate);

        if ($windows === []) {
            return [];
        }

        $sessionMinutes = $this->calculator->resolveSessionMinutes($service, $addonIds);
        $minStartManila = $nowManila->addHours($config['min_notice_hours']);
        $dayStartUtc = $targetDate->subMinutes($config['buffer_before'])->utc();
        $dayEndUtc = $targetDate->endOfDay()->addMinutes($config['buffer_after'])->utc();

        $activeBookings = Booking::query()
            ->effectivelyActive()
            ->overlappingOccupied($dayStartUtc, $dayEndUtc)
            ->get(['occupied_start_at', 'occupied_end_at']);

        return $this->calculator->evaluateDaySlots(
            $windows,
            $sessionMinutes,
            $minStartManila,
            $activeBookings,
            $config,
        )['slots'];
    }

    /**
     * @return array{
     *     start_at: CarbonImmutable,
     *     end_at: CarbonImmutable,
     *     occupied_start_at: CarbonImmutable,
     *     occupied_end_at: CarbonImmutable
     * }
     */
    public function resolveAndValidateWindow(
        CarbonImmutable $startAtUtc,
        int $durationMinutes,
        ?string $ignoreBookingId = null,
        bool $enforceNotice = true,
    ): array {
        $config = $this->calculator->scheduleConfig();
        $nowUtc = CarbonImmutable::now('UTC');
        $startUtc = $startAtUtc->utc();

        if ($startUtc->second !== 0 || $startUtc->microsecond !== 0) {
            throw ValidationException::withMessages([
                'start_at' => ['Selected time must align cleanly to the minute without seconds.'],
            ]);
        }

        $endUtc = $startUtc->addMinutes($durationMinutes);
        $occupiedStartUtc = $startUtc->subMinutes($config['buffer_before']);
        $occupiedEndUtc = $endUtc->addMinutes($config['buffer_after']);

        if (! $enforceNotice && $startUtc->lte($nowUtc)) {
            throw ValidationException::withMessages([
                'start_at' => ['Appointment start time must be in the future.'],
            ]);
        }

        if ($enforceNotice) {
            $startManila = $startUtc->setTimezone($config['timezone']);
            $endManila = $endUtc->setTimezone($config['timezone']);
            $nowManila = $nowUtc->setTimezone($config['timezone']);
            $minStartManila = $nowManila->addHours($config['min_notice_hours']);
            $maxDateManila = $nowManila->startOfDay()->addDays($config['max_horizon_days'])->endOfDay();

            if ($startManila->lt($minStartManila)) {
                throw ValidationException::withMessages([
                    'start_at' => ['Selected time does not meet the minimum advance notice requirement.'],
                ]);
            }

            if ($startManila->gt($maxDateManila)) {
                throw ValidationException::withMessages([
                    'start_at' => ['Selected date is beyond the allowed booking horizon.'],
                ]);
            }

            $windows = $this->workingWindowsForDate($startManila->startOfDay());
            $fitsWorkingHours = false;
            $fitsGridStep = false;
            $stepMinutes = max(1, $config['step_minutes']);

            foreach ($windows as [$windowStart, $windowEnd]) {
                if ($startManila->gte($windowStart) && $endManila->lte($windowEnd)) {
                    $fitsWorkingHours = true;
                    $offsetSeconds = $startManila->getTimestamp() - $windowStart->getTimestamp();
                    if (($offsetSeconds % ($stepMinutes * 60)) === 0) {
                        $fitsGridStep = true;
                        break;
                    }
                }
            }

            if (! $fitsWorkingHours) {
                throw ValidationException::withMessages([
                    'start_at' => ['Selected time falls outside artist working hours.'],
                ]);
            }

            if (! $fitsGridStep) {
                throw ValidationException::withMessages([
                    'start_at' => ["Selected time must align to {$stepMinutes}-minute booking intervals."],
                ]);
            }
        }

        $this->expireOverlappingStaleHolds($occupiedStartUtc, $occupiedEndUtc, $nowUtc, $ignoreBookingId);

        $conflictQuery = Booking::query()
            ->effectivelyActive($nowUtc)
            ->overlappingOccupied($occupiedStartUtc, $occupiedEndUtc);

        if ($ignoreBookingId !== null) {
            $conflictQuery->where('id', '!=', $ignoreBookingId);
        }

        if ($conflictQuery->orderBy('id')->lockForUpdate()->limit(1)->get(['id'])->isNotEmpty()) {
            throw ConflictException::slotUnavailable();
        }

        return [
            'start_at' => $startUtc,
            'end_at' => $endUtc,
            'occupied_start_at' => $occupiedStartUtc,
            'occupied_end_at' => $occupiedEndUtc,
        ];
    }

    public function expireStaleHoldsForUser(string $userId, ?CarbonImmutable $nowUtc = null): void
    {
        $now = $nowUtc ?? CarbonImmutable::now('UTC');

        $staleBookings = Booking::query()
            ->with('user')
            ->where('user_id', $userId)
            ->where('status', BookingStatus::PendingDeposit->value)
            ->whereNotNull('hold_expires_at')
            ->where('hold_expires_at', '<=', $now)
            ->orderBy('id')
            ->lockForUpdate()
            ->get();

        $this->markExpiredAndNotify($staleBookings, $now);
    }

    private function expireOverlappingStaleHolds(
        CarbonImmutable $occupiedStartUtc,
        CarbonImmutable $occupiedEndUtc,
        CarbonImmutable $nowUtc,
        ?string $ignoreBookingId = null,
    ): void {
        $staleBookings = Booking::query()
            ->with('user')
            ->where('status', BookingStatus::PendingDeposit->value)
            ->whereNotNull('hold_expires_at')
            ->where('hold_expires_at', '<=', $nowUtc)
            ->when($ignoreBookingId !== null, fn ($query) => $query->where('id', '!=', $ignoreBookingId))
            ->overlappingOccupied($occupiedStartUtc, $occupiedEndUtc)
            ->orderBy('id')
            ->lockForUpdate()
            ->get();

        $this->markExpiredAndNotify($staleBookings, $nowUtc);
    }

    /**
     * @param  Collection<int, Booking>  $staleBookings
     */
    private function markExpiredAndNotify(Collection $staleBookings, CarbonImmutable $nowUtc): void
    {
        if ($staleBookings->isEmpty()) {
            return;
        }

        Booking::query()
            ->whereIn('id', $staleBookings->pluck('id')->all())
            ->update([
                'status' => BookingStatus::Expired->value,
                'hold_expires_at' => null,
                'updated_at' => $nowUtc,
            ]);

        foreach ($staleBookings as $staleBooking) {
            $staleBooking->status = BookingStatus::Expired;
            $staleBooking->hold_expires_at = null;
            $this->notifications->sendHoldExpired($staleBooking);
        }
    }

    /**
     * @return list<array{0: CarbonImmutable, 1: CarbonImmutable}>
     */
    private function workingWindowsForDate(CarbonImmutable $manilaDate): array
    {
        $override = AvailabilityOverride::query()
            ->whereDate('date', $manilaDate->toDateString())
            ->first();

        if ($override !== null) {
            return $this->calculator->windowsForDay($manilaDate, $override, collect());
        }

        $dayRules = AvailabilityRule::query()
            ->where('day_of_week', $manilaDate->dayOfWeek)
            ->where('is_active', true)
            ->orderBy('start_time')
            ->get();

        return $this->calculator->windowsForDay($manilaDate, null, $dayRules);
    }
}
