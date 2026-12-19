<?php

namespace App\Services\Booking;

use App\Exceptions\ConflictException;
use App\Models\Booking;
use App\Models\BookingInspoMedia;
use App\Services\MediaPresignService;
use App\Support\DatabaseErrorClassifier;
use Illuminate\Database\QueryException;
use Illuminate\Validation\ValidationException;
use Throwable;

class BookingInspoService
{
    public function __construct(
        private readonly BookingTransactionGuard $transactionGuard,
        private readonly MediaPresignService $mediaPresignService,
    ) {}

    public function presignUpload(Booking $booking, string $mimeType, int $fileSizeBytes): array
    {
        $this->ensureActiveBooking($booking);
        $this->transactionGuard->assertNotExpiredHold($booking);
        $this->ensureWithinLimit($booking);

        return $this->mediaPresignService->presignBookingUpload($booking, 'inspo', $mimeType, $fileSizeBytes);
    }

    public function attach(Booking $booking, array $data): BookingInspoMedia
    {
        $this->mediaPresignService->assertBookingObjectKey(
            $booking,
            'inspo',
            $data['object_key'],
            'Inspiration media key does not match this booking.',
        );

        $verified = $this->mediaPresignService->verifyUploadedPrivateObject(
            $data['object_key'],
            MediaPresignService::IMAGE_MIMES,
            (int) config('booking.max_upload_bytes', 5242880),
        );

        $finalKey = null;

        try {
            return $this->transactionGuard->withLockedBooking($booking, function (Booking $locked) use ($data, $verified, &$finalKey): BookingInspoMedia {
                $this->ensureActiveBooking($locked);
                $this->transactionGuard->assertNotExpiredHold($locked);
                $this->ensureWithinLimit($locked);

                $finalKey = $this->mediaPresignService->promoteStagedPrivateObject($data['object_key'], 'inspo', $locked);

                if (BookingInspoMedia::query()->where('object_key', $finalKey)->exists()) {
                    throw ValidationException::withMessages([
                        'object_key' => ['This inspiration photo was already attached. Upload a new file.'],
                    ]);
                }

                return $locked->inspoMedia()->create([
                    'object_key' => $finalKey,
                    'mime_type' => $verified['mime_type'],
                    'file_size_bytes' => $verified['file_size_bytes'],
                    'caption' => $data['caption'] ?? null,
                ]);
            });
        } catch (QueryException $exception) {
            if ($finalKey !== null) {
                $this->mediaPresignService->deletePrivateObject($finalKey);
            }

            if (DatabaseErrorClassifier::isUniqueViolation($exception, 'object_key')) {
                throw ValidationException::withMessages([
                    'object_key' => ['This inspiration photo was already attached. Upload a new file.'],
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

    public function detach(Booking $booking, BookingInspoMedia $media): void
    {
        abort_if($media->booking_id !== $booking->id, 404);

        $objectKey = $this->transactionGuard->withLockedBooking($booking, function (Booking $locked) use ($media): string {
            $this->ensureActiveBooking($locked);
            $this->transactionGuard->assertNotExpiredHold($locked);

            $lockedMedia = $locked->inspoMedia()->whereKey($media->id)->first();
            abort_if($lockedMedia === null, 404);

            $key = $lockedMedia->object_key;
            $lockedMedia->delete();

            return $key;
        });

        $this->mediaPresignService->deletePrivateObject($objectKey);
    }

    private function ensureActiveBooking(Booking $booking): void
    {
        if (! $booking->status->holdsSlot()) {
            throw new ConflictException('Inspiration photos can only be modified on active bookings.');
        }
    }

    private function ensureWithinLimit(Booking $booking): void
    {
        $maxCount = (int) config('booking.max_inspo_per_booking', 5);

        if ($booking->inspoMedia()->count() >= $maxCount) {
            throw ValidationException::withMessages([
                'inspo' => ["You can attach up to {$maxCount} inspiration photos per booking."],
            ]);
        }
    }
}
