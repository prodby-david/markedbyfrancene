<?php

namespace App\Services\Booking;

use App\Enums\BookingStatus;
use App\Exceptions\ConflictException;
use App\Models\Booking;
use App\Models\Service;
use App\Models\ServiceAddon;
use App\Models\User;
use App\Services\Availability\SlotAvailabilityService;
use App\Services\PricingService;
use App\Support\DatabaseErrorClassifier;
use Carbon\CarbonImmutable;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use RuntimeException;

class BookingService
{
    private const MAX_REFERENCE_CODE_ATTEMPTS = 5;

    public function __construct(
        private readonly PricingService $pricingService,
        private readonly SlotAvailabilityService $slotAvailabilityService,
        private readonly BookingTransactionGuard $transactionGuard,
        private readonly BookingNotificationService $notifications,
    ) {}

    /**
     * @return array{
     *     bookings: LengthAwarePaginator,
     *     bucket_counts: array{action: int, upcoming: int, past: int},
     *     priority_booking: Booking|null
     * }
     */
    public function listForClient(User $client, ?string $statusFilter = null, int $perPage = 25): array
    {
        $rawCounts = $client->bookings()
            ->selectRaw('status, COUNT(*) as aggregate_count')
            ->groupBy('status')
            ->pluck('aggregate_count', 'status')
            ->all();

        $bucketCounts = [
            'action' => 0,
            'upcoming' => 0,
            'past' => 0,
        ];
        foreach ($rawCounts as $statusValue => $count) {
            $bucket = match ((string) $statusValue) {
                BookingStatus::PendingDeposit->value,
                BookingStatus::PendingVerification->value => 'action',
                BookingStatus::Confirmed->value => 'upcoming',
                default => 'past',
            };
            $bucketCounts[$bucket] += (int) $count;
        }

        $priorityBooking = $client->bookings()
            ->with(Booking::DETAIL_RELATIONS)
            ->whereIn('status', BookingStatus::activeValues())
            ->orderByRaw(
                'CASE status WHEN ? THEN 1 WHEN ? THEN 2 WHEN ? THEN 3 ELSE 4 END',
                [
                    BookingStatus::PendingDeposit->value,
                    BookingStatus::PendingVerification->value,
                    BookingStatus::Confirmed->value,
                ],
            )
            ->orderBy('start_at')
            ->first();

        $query = $client->bookings()
            ->with(Booking::DETAIL_RELATIONS)
            ->latest('start_at');

        if ($statusFilter !== null && $statusFilter !== '') {
            $statuses = match ($statusFilter) {
                'action' => [BookingStatus::PendingDeposit->value, BookingStatus::PendingVerification->value],
                'upcoming' => [BookingStatus::Confirmed->value],
                'past' => [
                    BookingStatus::Completed->value,
                    BookingStatus::CancelledByClient->value,
                    BookingStatus::DeclinedByAdmin->value,
                    BookingStatus::Expired->value,
                    BookingStatus::NoShow->value,
                ],
                default => [$statusFilter],
            };

            $query->whereIn('status', $statuses);
        }

        return [
            'bookings' => $query->paginate($perPage),
            'bucket_counts' => $bucketCounts,
            'priority_booking' => $priorityBooking,
        ];
    }

    /**
     * @return array{bookings: LengthAwarePaginator, status_counts: array<string, int>}
     */
    public function listForAdmin(?string $status = null, ?string $search = null, int $perPage = 25): array
    {
        $rawCounts = Booking::query()
            ->selectRaw('status, COUNT(*) as aggregate_count')
            ->groupBy('status')
            ->pluck('aggregate_count', 'status')
            ->all();

        $statusCounts = ['all' => 0];
        foreach (BookingStatus::cases() as $case) {
            $count = (int) ($rawCounts[$case->value] ?? 0);
            $statusCounts[$case->value] = $count;
            $statusCounts['all'] += $count;
        }

        $query = Booking::query()
            ->with(['user', ...Booking::DETAIL_RELATIONS])
            ->latest('start_at');

        if ($status !== null && $status !== '') {
            $query->where('status', $status);
        }

        if ($search !== null && trim($search) !== '') {
            $escaped = str_replace(['!', '%', '_'], ['!!', '!%', '!_'], mb_strtolower(trim($search)));
            $term = "%{$escaped}%";
            $query->where(function ($subQuery) use ($term): void {
                $subQuery
                    ->whereRaw("LOWER(reference_code) LIKE ? ESCAPE '!'", [$term])
                    ->orWhereRaw("LOWER(service_name_snapshot) LIKE ? ESCAPE '!'", [$term])
                    ->orWhereHas('user', function ($userQuery) use ($term): void {
                        $userQuery
                            ->whereRaw("LOWER(name) LIKE ? ESCAPE '!'", [$term])
                            ->orWhereRaw("LOWER(email) LIKE ? ESCAPE '!'", [$term]);
                    });
            });
        }

        return [
            'bookings' => $query->paginate($perPage),
            'status_counts' => $statusCounts,
        ];
    }

    public function create(User $client, array $data): Booking
    {
        for ($attempt = 1; $attempt <= self::MAX_REFERENCE_CODE_ATTEMPTS; $attempt++) {
            try {
                return $this->runHandlingSlotConflict(
                    fn (): Booking => $this->transactionGuard->runWithDeadlockRetry(
                        fn (): Booking => DB::transaction(function () use ($client, $data): Booking {
                            $this->transactionGuard->acquireCalendarWriteLock();

                            $nowUtc = CarbonImmutable::now('UTC');
                            $this->slotAvailabilityService->expireStaleHoldsForUser($client->id, $nowUtc);

                            $hasActiveCheckoutHold = Booking::query()
                                ->where('user_id', $client->id)
                                ->where('status', BookingStatus::PendingDeposit->value)
                                ->where(function ($query) use ($nowUtc): void {
                                    $query->whereNull('hold_expires_at')
                                        ->orWhere('hold_expires_at', '>', $nowUtc);
                                })
                                ->whereDoesntHave('depositProofs')
                                ->lockForUpdate()
                                ->exists();

                            if ($hasActiveCheckoutHold) {
                                throw new ConflictException(
                                    'You already have an active checkout hold awaiting deposit payment. Complete or cancel it before starting another booking.',
                                    'active_hold',
                                    'Client already holds an active unpaid checkout slot.',
                                );
                            }

                            $service = Service::query()->findOrFail($data['service_id']);
                            $selectedAddons = $this->resolveSelectedAddons($data['addons'] ?? []);
                            $estimatedOneWayFareCentavos = isset($data['estimated_one_way_fare_centavos'])
                                ? (int) $data['estimated_one_way_fare_centavos']
                                : null;
                            $initialTravelFeeCentavos = $estimatedOneWayFareCentavos !== null
                                ? $estimatedOneWayFareCentavos * 2
                                : 0;

                            $pricing = $this->pricingService->calculate($service, $selectedAddons, $initialTravelFeeCentavos);
                            $window = $this->slotAvailabilityService->resolveAndValidateWindow(
                                CarbonImmutable::parse($data['start_at'])->utc(),
                                $pricing['total_duration_minutes'],
                            );

                            $booking = Booking::query()->create([
                                'reference_code' => $this->generateReferenceCode(),
                                'user_id' => $client->id,
                                'service_id' => $service->id,
                                'service_name_snapshot' => $service->name,
                                'service_address' => $data['service_address'],
                                'client_notes' => $data['client_notes'] ?? null,
                                'start_at' => $window['start_at'],
                                'end_at' => $window['end_at'],
                                'occupied_start_at' => $window['occupied_start_at'],
                                'occupied_end_at' => $window['occupied_end_at'],
                                'total_duration_minutes' => $pricing['total_duration_minutes'],
                                'base_price_centavos' => $pricing['base_price_centavos'],
                                'addons_total_centavos' => $pricing['addons_total_centavos'],
                                'estimated_one_way_fare_centavos' => $estimatedOneWayFareCentavos,
                                'travel_fee_centavos' => $pricing['travel_fee_centavos'],
                                'total_centavos' => $pricing['total_centavos'],
                                'deposit_required_centavos' => $pricing['deposit_required_centavos'],
                                'status' => BookingStatus::PendingDeposit,
                                'hold_expires_at' => $nowUtc->addMinutes((int) config('booking.checkout_hold_minutes', 15)),
                            ]);

                            if ($pricing['addon_lines'] !== []) {
                                $booking->addons()->createMany($pricing['addon_lines']);
                            }

                            $this->notifications->sendBookingCreated($booking);

                            return $booking;
                        })
                    )
                );
            } catch (QueryException $exception) {
                if (
                    $attempt < self::MAX_REFERENCE_CODE_ATTEMPTS
                    && DatabaseErrorClassifier::isUniqueViolation($exception, 'reference_code')
                ) {
                    continue;
                }

                throw $exception;
            }
        }

        throw new RuntimeException('Failed to generate a unique booking reference code.');
    }

    public function rescheduleByAdmin(Booking $booking, CarbonImmutable $newStartAtUtc): Booking
    {
        return $this->runHandlingSlotConflict(
            fn (): Booking => $this->transactionGuard->runWithDeadlockRetry(
                fn (): Booking => DB::transaction(function () use ($booking, $newStartAtUtc): Booking {
                    $this->transactionGuard->acquireCalendarWriteLock();

                    $locked = Booking::query()->whereKey($booking->id)->lockForUpdate()->firstOrFail();

                    if ($locked->status->isTerminal()) {
                        throw new ConflictException('Terminal bookings cannot be rescheduled.');
                    }

                    $this->transactionGuard->assertNotExpiredHold($locked);

                    $previousStartAt = $locked->start_at;
                    $previousEndAt = $locked->end_at;

                    $window = $this->slotAvailabilityService->resolveAndValidateWindow(
                        $newStartAtUtc,
                        $locked->total_duration_minutes,
                        $locked->id,
                        false,
                    );

                    $locked->update([
                        'start_at' => $window['start_at'],
                        'end_at' => $window['end_at'],
                        'occupied_start_at' => $window['occupied_start_at'],
                        'occupied_end_at' => $window['occupied_end_at'],
                        'reminder_24h_sent_at' => $window['start_at']->gt(CarbonImmutable::now('UTC')->addHours(24))
                            ? null
                            : $locked->reminder_24h_sent_at,
                    ]);

                    $updated = $locked->refresh();

                    $this->notifications->sendBookingRescheduled(
                        $updated,
                        $previousStartAt,
                        $previousEndAt,
                    );

                    return $updated;
                })
            )
        );
    }

    public function updateTravelFeeByAdmin(Booking $booking, int $travelFeeCentavos): Booking
    {
        return $this->transactionGuard->withLockedBooking($booking, function (Booking $locked) use ($travelFeeCentavos): Booking {
            if ($locked->status->isTerminal()) {
                throw new ConflictException('Terminal bookings cannot update transportation fees.');
            }

            $this->transactionGuard->assertNotExpiredHold($locked);

            $previousTravelFeeCentavos = (int) $locked->travel_fee_centavos;
            $previousDepositCentavos = (int) $locked->deposit_required_centavos;
            $totalCentavos = $locked->base_price_centavos + $locked->addons_total_centavos + $travelFeeCentavos;
            $attributes = [
                'travel_fee_centavos' => $travelFeeCentavos,
                'total_centavos' => $totalCentavos,
                'travel_fee_confirmed_at' => CarbonImmutable::now('UTC'),
            ];

            if ($locked->status === BookingStatus::PendingDeposit) {
                $attributes['deposit_required_centavos'] = PricingService::calculateDepositCentavos($totalCentavos);
            }

            $locked->update($attributes);

            $updated = $locked->refresh();

            if ($previousTravelFeeCentavos !== $travelFeeCentavos) {
                $this->notifications->sendTravelFeeUpdated(
                    $updated,
                    $previousTravelFeeCentavos,
                    $previousDepositCentavos,
                );
            }

            return $updated;
        });
    }

    private function resolveSelectedAddons(array $requestedAddons): array
    {
        if ($requestedAddons === []) {
            return [];
        }

        $addonIds = array_column($requestedAddons, 'service_addon_id');
        $addonsById = ServiceAddon::query()
            ->whereIn('id', $addonIds)
            ->get()
            ->keyBy('id');

        $selectedAddons = [];
        foreach ($requestedAddons as $index => $item) {
            $addon = $addonsById->get($item['service_addon_id']);
            if ($addon === null) {
                throw ValidationException::withMessages([
                    "addons.{$index}.service_addon_id" => ['The selected add-on does not exist.'],
                ]);
            }

            $selectedAddons[] = [
                'addon' => $addon,
                'quantity' => (int) $item['quantity'],
            ];
        }

        return $selectedAddons;
    }

    private function runHandlingSlotConflict(callable $callback): Booking
    {
        try {
            return $callback();
        } catch (QueryException $exception) {
            if (DatabaseErrorClassifier::isExclusionConflict($exception)) {
                throw ConflictException::slotUnavailable();
            }

            throw $exception;
        }
    }

    private function generateReferenceCode(): string
    {
        do {
            $code = 'MBF-'.Str::upper(Str::random(6));
        } while (Booking::query()->where('reference_code', $code)->exists());

        return $code;
    }
}
