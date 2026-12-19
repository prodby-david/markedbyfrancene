<?php

namespace App\Services\Availability;

use App\Models\AvailabilityOverride;
use App\Models\AvailabilityRule;
use App\Models\Booking;
use App\Models\Service;
use Carbon\CarbonImmutable;

class MonthlyScheduleService
{
    public function __construct(
        private readonly AvailabilityWindowCalculator $calculator,
    ) {}

    public function getMonthSummary(CarbonImmutable $manilaMonthStart, Service $service, array $addonIds = []): array
    {
        $context = $this->resolveMonthContext($manilaMonthStart);

        if ($context['in_horizon']) {
            $sessionMinutes = $this->calculator->resolveSessionMinutes($service, $addonIds);
        } else {
            $this->calculator->ensureServiceIsActive($service);
            $sessionMinutes = 0;
        }

        $days = $this->evaluateMonthDays($context, $sessionMinutes);

        return [
            'month' => $context['month_start']->format('Y-m'),
            'timezone' => $context['config']['timezone'],
            'days' => $days,
        ];
    }

    private function evaluateMonthDays(array $context, int $sessionMinutes): array
    {
        $monthStart = $context['month_start'];
        [$activeRulesByDay, $overridesByDate, $activeBookings] = $context['in_horizon']
            ? $this->loadMonthInputs($monthStart, $context['month_end'], $context['config'])
            : [collect(), collect(), collect()];

        $days = [];

        for ($day = 1; $day <= $monthStart->daysInMonth; $day++) {
            $currentDate = $monthStart->day($day);
            $dateString = $currentDate->toDateString();
            $isPast = $currentDate->lt($context['today']);
            $isOutsideHorizon = $isPast || $currentDate->gt($context['max_date']);

            $openCount = 0;
            $eligibleCount = 0;

            if (! $isOutsideHorizon) {
                $windows = $this->calculator->windowsForDay(
                    $currentDate,
                    $overridesByDate->get($dateString),
                    $activeRulesByDay->get($currentDate->dayOfWeek, collect()),
                );

                if ($windows !== []) {
                    $evaluation = $this->calculator->evaluateDaySlots(
                        $windows,
                        $sessionMinutes,
                        $context['min_start'],
                        $activeBookings,
                        $context['config'],
                    );

                    $openCount = count($evaluation['slots']);
                    $eligibleCount = $evaluation['eligible_count'];
                }
            }

            $days[] = [
                'date' => $dateString,
                'status' => match (true) {
                    $isOutsideHorizon => 'outside_horizon',
                    $openCount > 0 => 'open',
                    $eligibleCount > 0 => 'booked',
                    default => 'closed',
                },
                'open_slots_count' => $openCount,
            ];
        }

        return $days;
    }

    private function resolveMonthContext(CarbonImmutable $manilaMonthStart): array
    {
        $config = $this->calculator->scheduleConfig();
        $monthStart = $manilaMonthStart->setTimezone($config['timezone'])->startOfMonth();
        $monthEnd = $monthStart->endOfMonth()->startOfDay();
        $nowManila = CarbonImmutable::now($config['timezone']);
        $today = $nowManila->startOfDay();
        $maxDate = $today->addDays($config['max_horizon_days']);

        return [
            'config' => $config,
            'month_start' => $monthStart,
            'month_end' => $monthEnd,
            'today' => $today,
            'max_date' => $maxDate,
            'min_start' => $nowManila->addHours($config['min_notice_hours']),
            'in_horizon' => ! $monthEnd->lt($today) && ! $monthStart->gt($maxDate),
        ];
    }

    private function loadMonthInputs(CarbonImmutable $monthStart, CarbonImmutable $monthEndDay, array $config): array
    {
        $activeRulesByDay = AvailabilityRule::query()
            ->where('is_active', true)
            ->orderBy('start_time')
            ->get()
            ->groupBy('day_of_week');

        $overridesByDate = AvailabilityOverride::query()
            ->whereDate('date', '>=', $monthStart->toDateString())
            ->whereDate('date', '<=', $monthEndDay->toDateString())
            ->get()
            ->keyBy(fn (AvailabilityOverride $override): string => $override->date->format('Y-m-d'));

        $activeBookings = Booking::query()
            ->effectivelyActive()
            ->overlappingOccupied(
                $monthStart->subMinutes($config['buffer_before'])->utc(),
                $monthEndDay->endOfDay()->addMinutes($config['buffer_after'])->utc(),
            )
            ->orderBy('occupied_start_at')
            ->get(['occupied_start_at', 'occupied_end_at']);

        return [$activeRulesByDay, $overridesByDate, $activeBookings];
    }
}
