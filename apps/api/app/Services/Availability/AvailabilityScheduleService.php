<?php

namespace App\Services\Availability;

use App\Models\AvailabilityOverride;
use App\Models\AvailabilityRule;
use App\Models\Booking;
use App\Support\DatabaseErrorClassifier;
use Illuminate\Database\QueryException;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class AvailabilityScheduleService
{
    private const RULES_ADVISORY_LOCK_KEY = 78241094;

    public function __construct(
        private readonly ScheduleConflictService $scheduleConflictService,
    ) {}

    /**
     * @return Collection<int, AvailabilityRule>
     */
    public function listWeeklyRules(): Collection
    {
        return AvailabilityRule::query()
            ->orderBy('day_of_week')
            ->orderBy('start_time')
            ->get();
    }

    /**
     * @param  array<int, array<string, mixed>>  $incomingRules
     * @return array{rules: Collection<int, AvailabilityRule>, conflicts: Collection<int, Booking>}
     */
    public function replaceWeeklyRules(array $incomingRules): array
    {
        $savedRules = DB::transaction(function () use ($incomingRules): Collection {
            if (DB::getDriverName() === 'pgsql') {
                DB::statement('SELECT pg_advisory_xact_lock(?)', [self::RULES_ADVISORY_LOCK_KEY]);
            }

            AvailabilityRule::query()->orderBy('id')->lockForUpdate()->get(['id']);
            AvailabilityRule::query()->delete();

            $created = collect();

            foreach ($incomingRules as $rule) {
                $created->push(AvailabilityRule::query()->create([
                    'day_of_week' => $rule['day_of_week'],
                    'start_time' => $rule['start_time'],
                    'end_time' => $rule['end_time'],
                    'is_active' => $rule['is_active'],
                ]));
            }

            return $created->sortBy(['day_of_week', 'start_time'])->values();
        });

        $conflicts = $this->scheduleConflictService->findForRules($savedRules);

        return [
            'rules' => $savedRules,
            'conflicts' => $conflicts,
        ];
    }

    /**
     * @return Collection<int, AvailabilityOverride>
     */
    public function listOverrides(): Collection
    {
        return AvailabilityOverride::query()
            ->orderBy('date')
            ->get();
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array{override: AvailabilityOverride, conflicts: Collection<int, Booking>}
     */
    public function upsertOverride(array $data): array
    {
        $override = DB::transaction(
            fn (): AvailabilityOverride => $this->upsertOverrideRow($data),
        );

        $conflicts = $this->scheduleConflictService->findForOverride($override);

        return [
            'override' => $override,
            'conflicts' => $conflicts,
        ];
    }

    /**
     * @return Collection<int, Booking>
     */
    public function deleteOverride(AvailabilityOverride $override): Collection
    {
        $dateString = $override->date->format('Y-m-d');

        DB::transaction(function () use ($override): void {
            $locked = AvailabilityOverride::query()
                ->whereKey($override->id)
                ->lockForUpdate()
                ->first();

            $locked?->delete();
        });

        return $this->scheduleConflictService->findForRevertedDate($dateString);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private function upsertOverrideRow(array $data): AvailabilityOverride
    {
        $isClosed = (bool) $data['is_closed'];
        $attributes = [
            'is_closed' => $isClosed,
            'start_time' => $isClosed ? null : $data['start_time'],
            'end_time' => $isClosed ? null : $data['end_time'],
            'reason' => $data['reason'] ?? null,
        ];

        $existing = AvailabilityOverride::query()
            ->whereDate('date', $data['date'])
            ->lockForUpdate()
            ->first();

        if ($existing !== null) {
            $existing->update($attributes);

            return $existing->refresh();
        }

        try {
            return DB::transaction(fn (): AvailabilityOverride => AvailabilityOverride::query()->create([
                'date' => $data['date'],
                ...$attributes,
            ]));
        } catch (QueryException $exception) {
            if (! DatabaseErrorClassifier::isUniqueViolation($exception)) {
                throw $exception;
            }

            $existing = AvailabilityOverride::query()
                ->whereDate('date', $data['date'])
                ->lockForUpdate()
                ->firstOrFail();

            $existing->update($attributes);

            return $existing->refresh();
        }
    }
}
