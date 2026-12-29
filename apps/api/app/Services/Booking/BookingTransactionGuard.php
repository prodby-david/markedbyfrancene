<?php

namespace App\Services\Booking;

use App\Enums\BookingStatus;
use App\Exceptions\ConflictException;
use App\Models\Booking;
use App\Support\DatabaseErrorClassifier;
use Carbon\CarbonImmutable;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class BookingTransactionGuard
{
    private const CALENDAR_ADVISORY_LOCK_KEY = 78241091;

    /**
     * @template T
     *
     * @param  callable(Booking): T  $callback
     * @return T
     */
    public function withLockedBooking(Booking $booking, callable $callback): mixed
    {
        return $this->runWithDeadlockRetry(
            fn (): mixed => DB::transaction(function () use ($booking, $callback): mixed {
                $locked = Booking::query()->whereKey($booking->id)->lockForUpdate()->firstOrFail();

                return $callback($locked);
            })
        );
    }

    public function acquireCalendarWriteLock(): void
    {
        if (DB::getDriverName() === 'pgsql') {
            DB::statement('SELECT pg_advisory_xact_lock(?)', [self::CALENDAR_ADVISORY_LOCK_KEY]);
        }
    }

    /**
     * @template T
     *
     * @param  callable(): T  $callback
     * @return T
     */
    public function runWithDeadlockRetry(callable $callback, int $maxAttempts = 3): mixed
    {
        for ($attempt = 1; $attempt <= $maxAttempts; $attempt++) {
            try {
                return $callback();
            } catch (QueryException $exception) {
                if ($attempt < $maxAttempts && DatabaseErrorClassifier::isDeadlock($exception)) {
                    continue;
                }

                throw $exception;
            }
        }

        return $callback();
    }

    public function assertNotExpiredHold(Booking $booking): void
    {
        if (
            $booking->status === BookingStatus::PendingDeposit
            && $booking->hold_expires_at !== null
            && $booking->hold_expires_at->isPast()
        ) {
            throw new ConflictException(
                'The booking hold has expired.',
                'hold_expired',
                'The deposit hold window for this booking has elapsed.',
            );
        }
    }

    public function ensureOutsideClientCutoff(Booking $booking, string $message): void
    {
        if ($booking->start_at->lte(CarbonImmutable::now('UTC'))) {
            throw ValidationException::withMessages([
                'booking' => ['Past appointments cannot be modified or cancelled.'],
            ]);
        }

        $cutoffHours = (int) config('booking.client_cutoff_hours', 48);

        if (
            $booking->status === BookingStatus::Confirmed
            && CarbonImmutable::now('UTC')->addHours($cutoffHours)->gt($booking->start_at)
        ) {
            throw ValidationException::withMessages([
                'booking' => [str_replace(':hours', (string) $cutoffHours, $message)],
            ]);
        }
    }
}
