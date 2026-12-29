<?php

namespace App\Services\Booking;

use App\Enums\BookingStatus;
use App\Enums\DepositProofStatus;
use App\Exceptions\ConflictException;
use App\Models\Booking;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class BookingLifecycleService
{
    public function __construct(
        private readonly BookingTransactionGuard $transactionGuard,
        private readonly BookingNotificationService $notifications,
    ) {}

    public function cancelByClient(Booking $booking, ?string $reason): Booking
    {
        return $this->transactionGuard->withLockedBooking($booking, function (Booking $locked) use ($reason): Booking {
            if (! $locked->status->holdsSlot()) {
                throw new ConflictException('Only active bookings can be cancelled.');
            }

            $this->transactionGuard->assertNotExpiredHold($locked);

            $this->transactionGuard->ensureOutsideClientCutoff(
                $locked,
                'Confirmed bookings cannot be self-cancelled within :hours hours of the session. Please contact the artist directly.',
            );

            $wasConfirmed = $locked->status === BookingStatus::Confirmed;

            $locked->update([
                'status' => BookingStatus::CancelledByClient,
                'cancellation_reason' => $reason,
                'hold_expires_at' => null,
            ]);

            $updated = $locked->refresh();
            $this->notifications->sendBookingCancelled($updated, $reason, $wasConfirmed);

            return $updated;
        });
    }

    public function declineByAdmin(Booking $booking, User $admin, string $reason): Booking
    {
        return $this->transactionGuard->withLockedBooking($booking, function (Booking $locked) use ($admin, $reason): Booking {
            if ($locked->status->isTerminal()) {
                throw new ConflictException('Terminal bookings cannot be declined.');
            }

            $this->transactionGuard->assertNotExpiredHold($locked);

            $locked->depositProofs()
                ->where('status', DepositProofStatus::Pending->value)
                ->update([
                    'status' => DepositProofStatus::Rejected->value,
                    'rejection_reason' => $reason,
                    'reviewed_by' => $admin->id,
                    'reviewed_at' => CarbonImmutable::now('UTC'),
                ]);

            $locked->update([
                'status' => BookingStatus::DeclinedByAdmin,
                'cancellation_reason' => $reason,
                'hold_expires_at' => null,
            ]);

            $updated = $locked->refresh();
            $this->notifications->sendBookingDeclined($updated, $reason);

            return $updated;
        });
    }

    public function markCompleted(Booking $booking): Booking
    {
        return $this->transitionConfirmedOutcome($booking, BookingStatus::Completed);
    }

    public function markNoShow(Booking $booking): Booking
    {
        return $this->transitionConfirmedOutcome($booking, BookingStatus::NoShow);
    }

    public function expireStaleHolds(): int
    {
        $nowUtc = CarbonImmutable::now('UTC');
        $totalExpired = 0;

        while (true) {
            $batchCount = $this->transactionGuard->runWithDeadlockRetry(
                fn (): int => DB::transaction(function () use ($nowUtc): int {
                    $query = Booking::query()
                        ->with('user')
                        ->where('status', BookingStatus::PendingDeposit->value)
                        ->whereNotNull('hold_expires_at')
                        ->where('hold_expires_at', '<=', $nowUtc)
                        ->orderBy('id')
                        ->limit(100);

                    if (DB::getDriverName() === 'pgsql') {
                        $query->lock('for update skip locked');
                    } else {
                        $query->lockForUpdate();
                    }

                    $staleBookings = $query->get();

                    if ($staleBookings->isEmpty()) {
                        return 0;
                    }

                    $this->markExpiredAndNotify($staleBookings, $nowUtc);

                    return $staleBookings->count();
                })
            );

            $totalExpired += $batchCount;

            if ($batchCount < 100) {
                break;
            }
        }

        return $totalExpired;
    }

    /**
     * @param  Collection<int, Booking>  $staleBookings
     */
    public function markExpiredAndNotify(Collection $staleBookings, CarbonImmutable $nowUtc): void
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

    private function transitionConfirmedOutcome(Booking $booking, BookingStatus $targetStatus): Booking
    {
        return $this->transactionGuard->withLockedBooking($booking, function (Booking $locked) use ($targetStatus): Booking {
            if ($locked->status !== BookingStatus::Confirmed) {
                throw new ConflictException('Only confirmed bookings can be marked as completed or no-show.');
            }

            $locked->update([
                'status' => $targetStatus,
            ]);

            return $locked->refresh();
        });
    }
}
