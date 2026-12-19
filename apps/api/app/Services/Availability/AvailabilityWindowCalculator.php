<?php

namespace App\Services\Availability;

use App\Models\AvailabilityOverride;
use App\Models\AvailabilityRule;
use App\Models\Booking;
use App\Models\Service;
use App\Models\ServiceAddon;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;
use Illuminate\Validation\ValidationException;

class AvailabilityWindowCalculator
{
    /**
     * @return array{
     *     timezone: string,
     *     buffer_before: int,
     *     buffer_after: int,
     *     step_minutes: int,
     *     min_notice_hours: int,
     *     max_horizon_days: int
     * }
     */
    public function scheduleConfig(): array
    {
        return [
            'timezone' => (string) config('booking.timezone', 'Asia/Manila'),
            'buffer_before' => (int) config('booking.travel_buffer_before_minutes', 0),
            'buffer_after' => (int) config('booking.travel_buffer_after_minutes', 60),
            'step_minutes' => (int) config('booking.slot_step_minutes', 30),
            'min_notice_hours' => (int) config('booking.min_notice_hours', 24),
            'max_horizon_days' => (int) config('booking.max_horizon_days', 180),
        ];
    }

    public function ensureServiceIsActive(Service $service): void
    {
        if (! $service->is_active) {
            throw ValidationException::withMessages([
                'service_id' => ['The selected service is not active.'],
            ]);
        }
    }

    /**
     * @param  array<int, string>  $addonIds
     */
    public function resolveSessionMinutes(Service $service, array $addonIds = []): int
    {
        $this->ensureServiceIsActive($service);

        return $service->duration_minutes + $this->resolveExtraMinutes($service, $addonIds);
    }

    /**
     * @param  Collection<int, AvailabilityRule>  $dayRules
     * @return list<array{0: CarbonImmutable, 1: CarbonImmutable}>
     */
    public function windowsForDay(
        CarbonImmutable $manilaDate,
        ?AvailabilityOverride $override,
        Collection $dayRules,
    ): array {
        if ($override !== null) {
            if ($override->is_closed || $override->start_time === null || $override->end_time === null) {
                return [];
            }

            return [[
                $manilaDate->setTimeFromTimeString((string) $override->start_time),
                $manilaDate->setTimeFromTimeString((string) $override->end_time),
            ]];
        }

        return $dayRules
            ->map(fn (AvailabilityRule $rule): array => [
                $manilaDate->setTimeFromTimeString((string) $rule->start_time),
                $manilaDate->setTimeFromTimeString((string) $rule->end_time),
            ])
            ->sortBy(fn (array $window): int => $window[0]->getTimestamp())
            ->values()
            ->all();
    }

    /**
     * @param  list<array{0: CarbonImmutable, 1: CarbonImmutable}>  $windows
     */
    public function fitsAnyWindow(
        CarbonImmutable $startManila,
        CarbonImmutable $endManila,
        array $windows,
    ): bool {
        foreach ($windows as [$windowStart, $windowEnd]) {
            if ($startManila->gte($windowStart) && $endManila->lte($windowEnd)) {
                return true;
            }
        }

        return false;
    }

    /**
     * @param  list<array{0: CarbonImmutable, 1: CarbonImmutable}>  $windows
     * @param  Collection<int, Booking>  $activeBookings
     * @param  array{
     *     timezone: string,
     *     buffer_before: int,
     *     buffer_after: int,
     *     step_minutes: int,
     *     min_notice_hours: int,
     *     max_horizon_days: int
     * }  $config
     * @return array{
     *     eligible_count: int,
     *     slots: list<array{
     *         start_at_manila: CarbonImmutable,
     *         start_at_utc: CarbonImmutable,
     *         end_at_manila: CarbonImmutable,
     *         end_at_utc: CarbonImmutable
     *     }>
     * }
     */
    public function evaluateDaySlots(
        array $windows,
        int $sessionMinutes,
        CarbonImmutable $minStartManila,
        Collection $activeBookings,
        array $config,
    ): array {
        $eligibleCount = 0;
        $slots = [];

        foreach ($windows as [$windowStart, $windowEnd]) {
            $cursor = $windowStart;

            while ($cursor->addMinutes($sessionMinutes)->lte($windowEnd)) {
                if ($cursor->gte($minStartManila)) {
                    $eligibleCount++;

                    $endManila = $cursor->addMinutes($sessionMinutes);
                    $startUtc = $cursor->utc();
                    $endUtc = $endManila->utc();
                    $occStartUtc = $startUtc->subMinutes($config['buffer_before']);
                    $occEndUtc = $endUtc->addMinutes($config['buffer_after']);

                    $hasOverlap = $activeBookings->contains(
                        fn (Booking $booking): bool => $booking->occupied_start_at->lt($occEndUtc)
                            && $booking->occupied_end_at->gt($occStartUtc),
                    );

                    if (! $hasOverlap) {
                        $slots[] = [
                            'start_at_manila' => $cursor,
                            'start_at_utc' => $startUtc,
                            'end_at_manila' => $endManila,
                            'end_at_utc' => $endUtc,
                        ];
                    }
                }

                $cursor = $cursor->addMinutes($config['step_minutes']);
            }
        }

        return [
            'eligible_count' => $eligibleCount,
            'slots' => $slots,
        ];
    }

    /**
     * @param  array<int, string>  $addonIds
     */
    private function resolveExtraMinutes(Service $service, array $addonIds): int
    {
        if ($addonIds === []) {
            return 0;
        }

        $counts = array_count_values($addonIds);

        $addons = ServiceAddon::query()
            ->whereIn('id', array_keys($counts))
            ->where('is_active', true)
            ->where(function ($query) use ($service): void {
                $query->whereNull('service_id')
                    ->orWhere('service_id', $service->id);
            })
            ->get(['id', 'extra_minutes', 'max_quantity']);

        return (int) $addons->sum(function (ServiceAddon $addon) use ($counts): int {
            $requestedCount = (int) ($counts[$addon->id] ?? 0);
            $effectiveCount = min($requestedCount, max(1, (int) $addon->max_quantity));

            return $addon->extra_minutes * $effectiveCount;
        });
    }
}
