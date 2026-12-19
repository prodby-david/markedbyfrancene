<?php

namespace App\Services;

use App\Enums\BookingStatus;
use App\Enums\DepositProofStatus;
use App\Exceptions\ConflictException;
use App\Models\Booking;
use App\Models\DepositProof;
use App\Models\User;
use App\Services\Booking\BookingNotificationService;
use App\Services\Booking\BookingTransactionGuard;
use App\Support\DatabaseErrorClassifier;
use Carbon\CarbonImmutable;
use Illuminate\Database\QueryException;
use Illuminate\Validation\ValidationException;
use Throwable;

class DepositVerificationService
{
    public function __construct(
        private readonly BookingTransactionGuard $transactionGuard,
        private readonly MediaPresignService $mediaPresignService,
        private readonly BookingNotificationService $notifications,
    ) {}

    public function presignUpload(Booking $booking, string $mimeType, int $fileSizeBytes): array
    {
        if ($booking->status !== BookingStatus::PendingDeposit) {
            throw new ConflictException(
                'Deposit proof can only be uploaded for bookings awaiting deposit.',
                'booking',
                'Booking is not in pending_deposit status.',
            );
        }

        $this->transactionGuard->assertNotExpiredHold($booking);

        return $this->mediaPresignService->presignBookingUpload($booking, 'deposits', $mimeType, $fileSizeBytes);
    }

    public function submitProof(Booking $booking, array $data): DepositProof
    {
        $this->mediaPresignService->assertBookingObjectKey(
            $booking,
            'deposits',
            $data['object_key'],
            'Deposit proof key does not match this booking.',
        );

        $verified = $this->mediaPresignService->verifyUploadedPrivateObject(
            $data['object_key'],
            MediaPresignService::DEPOSIT_MIMES,
            (int) config('booking.max_upload_bytes', 5242880),
        );

        $finalKey = null;

        try {
            return $this->transactionGuard->withLockedBooking($booking, function (Booking $locked) use ($data, $verified, &$finalKey): DepositProof {
                if ($locked->status !== BookingStatus::PendingDeposit) {
                    throw new ConflictException('Booking is not awaiting deposit proof upload.');
                }

                $this->transactionGuard->assertNotExpiredHold($locked);

                $finalKey = $this->mediaPresignService->promoteStagedPrivateObject($data['object_key'], 'deposits', $locked);

                if (DepositProof::query()->where('object_key', $finalKey)->exists()) {
                    throw ValidationException::withMessages([
                        'object_key' => ['This receipt file was already submitted. Upload a fresh receipt image.'],
                    ]);
                }

                $proof = $locked->depositProofs()->create([
                    'object_key' => $finalKey,
                    'mime_type' => $verified['mime_type'],
                    'file_size_bytes' => $verified['file_size_bytes'],
                    'payment_reference' => $data['payment_reference'] ?? null,
                    'amount_centavos' => $data['amount_centavos'] ?? null,
                    'status' => DepositProofStatus::Pending,
                ]);

                $locked->update([
                    'status' => BookingStatus::PendingVerification,
                    'hold_expires_at' => null,
                ]);

                $this->notifications->sendDepositProofReceived($locked->refresh());

                return $proof;
            });
        } catch (QueryException $exception) {
            if ($finalKey !== null) {
                $this->mediaPresignService->deletePrivateObject($finalKey);
            }

            if (DatabaseErrorClassifier::isUniqueViolation($exception, 'object_key')) {
                throw ValidationException::withMessages([
                    'object_key' => ['This receipt file was already submitted. Upload a fresh receipt image.'],
                ]);
            }

            throw $exception;
        } catch (Throwable $exception) {
            if ($finalKey !== null) {
                $this->mediaPresignService->deletePrivateObject($finalKey);
            }

            throw $exception;
        }
    }

    public function approve(Booking $booking, User $admin): Booking
    {
        return $this->transactionGuard->withLockedBooking($booking, function (Booking $locked) use ($admin): Booking {
            if ($locked->status !== BookingStatus::PendingVerification) {
                throw new ConflictException('Only bookings pending verification can have deposits approved.');
            }

            $proof = $this->latestPendingProof($locked);

            if ($proof === null) {
                throw new ConflictException('No pending deposit proof was found for this booking.');
            }

            $proof->update([
                'status' => DepositProofStatus::Approved,
                'rejection_reason' => null,
                'reviewed_by' => $admin->id,
                'reviewed_at' => CarbonImmutable::now('UTC'),
            ]);

            $locked->update([
                'status' => BookingStatus::Confirmed,
            ]);

            $updated = $locked->refresh();
            $this->notifications->sendDepositApproved($updated);

            return $updated;
        });
    }

    public function requestReupload(Booking $booking, User $admin, string $rejectionReason): Booking
    {
        return $this->transactionGuard->withLockedBooking($booking, function (Booking $locked) use ($admin, $rejectionReason): Booking {
            if ($locked->status !== BookingStatus::PendingVerification) {
                throw new ConflictException('Re-upload can only be requested for bookings pending verification.');
            }

            $proof = $this->latestPendingProof($locked);

            if ($proof === null) {
                throw new ConflictException('No pending deposit proof was found for this booking.');
            }

            $proof->update([
                'status' => DepositProofStatus::Rejected,
                'rejection_reason' => $rejectionReason,
                'reviewed_by' => $admin->id,
                'reviewed_at' => CarbonImmutable::now('UTC'),
            ]);

            $locked->update([
                'status' => BookingStatus::PendingDeposit,
                'deposit_required_centavos' => PricingService::calculateDepositCentavos((int) $locked->total_centavos),
                'hold_expires_at' => CarbonImmutable::now('UTC')->addHours((int) config('booking.reupload_hold_hours', 24)),
            ]);

            $updated = $locked->refresh();
            $this->notifications->sendDepositReuploadRequested($updated, $rejectionReason);

            return $updated;
        });
    }

    public function temporaryViewUrl(Booking $booking, ?string $proofId = null): string
    {
        $proof = $booking->depositProofs()
            ->when($proofId !== null, fn ($query) => $query->whereKey($proofId))
            ->latest('created_at')
            ->first();

        abort_if($proof === null, 404);

        return $this->mediaPresignService->temporaryViewUrl($proof->object_key);
    }

    private function latestPendingProof(Booking $locked): ?DepositProof
    {
        return $locked->depositProofs()
            ->where('status', DepositProofStatus::Pending->value)
            ->latest('created_at')
            ->first();
    }
}
