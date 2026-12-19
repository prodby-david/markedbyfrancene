<?php

namespace App\Services\Availability;

use App\Models\AvailabilityOverride;
use App\Models\AvailabilityRule;
use App\Models\Booking;
use Carbon\CarbonImmutable;
use DateTimeInterface;
use Illuminate\Support\Collection;

class ScheduleConflictService
{
    public function __construct(
        private readonly AvailabilityWindowCalculator $calculator,
    ) {}

    /**
     * @param  Collection<int, AvailabilityRule>  $rules
     * @return Collection<int, Booking>
     */
    public function findForRules(Collection $rules): Collection
    {
        $timezone = $this->calculator->scheduleConfig()['timezone'];
        $overrideDates = AvailabilityOverride::query()
            ->whereDate('date', '>=', CarbonImmutable::now($timezone)->toDateString())
            ->pluck('date')
            ->map(fn ($date): string => $this->formatDateString($date))
            ->flip();

        $activeRulesByDay = $rules
            ->filter(fn (AvailabilityRule $rule): bool => $rule->is_active)
            ->groupBy('day_of_week');

        $nowUtc = CarbonImmutable::now('UTC');

        return Booking::query()
            ->with('user')
            ->effectivelyActive($nowUtc)
            ->where('start_at', '>=', $nowUtc)
            ->orderBy('start_at')
            ->get()
            ->filter(function (Booking $booking) use ($timezone, $overrideDates, $activeRulesByDay): bool {
                [$startManila, $endManila] = $this->bookingManilaBounds($booking, $timezone);

                if ($overrideDates->has($startManila->toDateString())) {
                    return false;
                }

                $windows = $this->calculator->windowsForDay(
                    $startManila->startOfDay(),
                    null,
                    $activeRulesByDay->get($startManila->dayOfWeek, collect()),
                );

                return ! $this->calculator->fitsAnyWindow($startManila, $endManila, $windows);
            })
            ->values();
    }

    /**
     * @return Collection<int, Booking>
     */
    public function findForOverride(AvailabilityOverride $override): Collection
    {
        return $this->findConflictsForSingleDate($this->formatDateString($override->date), $override);
    }

    /**
     * @return Collection<int, Booking>
     */
    public function findForRevertedDate(string $dateString): Collection
    {
        return $this->findConflictsForSingleDate($dateString, null);
    }

    /**
     * @return Collection<int, Booking>
     */
    private function findConflictsForSingleDate(string $dateString, ?AvailabilityOverride $override): Collection
    {
        $timezone = $this->calculator->scheduleConfig()['timezone'];
        $nowUtc = CarbonImmutable::now('UTC');
        $targetDate = CarbonImmutable::createFromFormat('!Y-m-d', $dateString, $timezone)->startOfDay();

        $bookings = Booking::query()
            ->with('user')
            ->effectivelyActive($nowUtc)
            ->where('start_at', '>=', $nowUtc)
            ->whereBetween('start_at', [$targetDate->utc(), $targetDate->endOfDay()->utc()])
            ->orderBy('start_at')
            ->get();

        if ($bookings->isEmpty()) {
            return $bookings;
        }

        $dayRules = $override === null
            ? AvailabilityRule::query()
                ->where('day_of_week', $targetDate->dayOfWeek)
                ->where('is_active', true)
                ->orderBy('start_time')
                ->get()
            : collect();

        $windows = $this->calculator->windowsForDay($targetDate, $override, $dayRules);

        if ($windows === []) {
            return $bookings;
        }

        return $bookings
            ->filter(function (Booking $booking) use ($timezone, $windows): bool {
                [$startManila, $endManila] = $this->bookingManilaBounds($booking, $timezone);

                return ! $this->calculator->fitsAnyWindow($startManila, $endManila, $windows);
            })
            ->values();
    }

    /**
     * @return array{0: CarbonImmutable, 1: CarbonImmutable}
     */
    private function bookingManilaBounds(Booking $booking, string $timezone): array
    {
        return [
            CarbonImmutable::instance($booking->start_at)->setTimezone($timezone),
            CarbonImmutable::instance($booking->end_at)->setTimezone($timezone),
        ];
    }

    private function formatDateString(mixed $date): string
    {
        if ($date instanceof DateTimeInterface) {
            return $date->format('Y-m-d');
        }

        return CarbonImmutable::parse((string) $date)->toDateString();
    }
}
