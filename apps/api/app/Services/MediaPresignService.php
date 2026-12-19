<?php

namespace App\Services;

use App\Exceptions\ConflictException;
use App\Models\Booking;
use finfo;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use RuntimeException;

class MediaPresignService
{
    public const IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/webp'];

    public const DEPOSIT_MIMES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

    private const BLOCKED_UPLOAD_HEADERS = ['host', 'content-length', 'connection', 'origin'];

    public function presignBookingUpload(
        Booking $booking,
        string $folder,
        string $mimeType,
        int $fileSizeBytes,
    ): array {
        return $this->buildUploadPayload(
            $this->buildStagingObjectKey($folder, $booking, $mimeType),
            $mimeType,
            $fileSizeBytes,
        );
    }

    public function assertBookingObjectKey(Booking $booking, string $folder, string $objectKey, string $message): void
    {
        $extensions = $folder === 'deposits' ? 'jpg|png|webp|pdf' : 'jpg|png|webp';
        $pattern = sprintf(
            '#^private/staging/%s/%s/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(%s)$#',
            preg_quote($folder, '#'),
            preg_quote((string) $booking->id, '#'),
            $extensions,
        );

        if (preg_match($pattern, $objectKey) !== 1) {
            throw ValidationException::withMessages([
                'object_key' => [$message],
            ]);
        }
    }

    /**
     * Verify that a presigned staged private object exists on disk, falls within
     * allowed byte bounds, and matches an allowed magic-byte MIME type.
     * Invalid objects are deleted immediately and never persisted.
     *
     * @param  list<string>  $allowedMimes
     * @return array{mime_type: string, file_size_bytes: int}
     */
    public function verifyUploadedPrivateObject(string $objectKey, array $allowedMimes, int $maxBytes): array
    {
        $disk = Storage::disk($this->privateDisk());

        if (! $disk->exists($objectKey)) {
            throw ValidationException::withMessages([
                'object_key' => ['Uploaded file was not found in storage. Please re-upload and try again.'],
            ]);
        }

        $actualSize = (int) $disk->size($objectKey);
        if ($actualSize < 1 || $actualSize > $maxBytes) {
            $disk->delete($objectKey);

            throw ValidationException::withMessages([
                'file_size_bytes' => ['Uploaded file size is invalid or exceeds the allowed upload limit.'],
            ]);
        }

        $stream = $disk->readStream($objectKey);
        $head = is_resource($stream) ? stream_get_contents($stream, 8192) : false;
        if (is_resource($stream)) {
            fclose($stream);
        }

        if (! is_string($head) || $head === '') {
            $disk->delete($objectKey);

            throw ValidationException::withMessages([
                'object_key' => ['Uploaded file could not be inspected. Please re-upload a valid file.'],
            ]);
        }

        $detectedMime = (new finfo(FILEINFO_MIME_TYPE))->buffer($head);
        $normalizedMime = match ($detectedMime) {
            'image/jpg', 'image/pjpeg' => 'image/jpeg',
            default => is_string($detectedMime) ? $detectedMime : '',
        };

        if (! in_array($normalizedMime, $allowedMimes, true)) {
            $disk->delete($objectKey);

            throw ValidationException::withMessages([
                'mime_type' => ['Uploaded file content does not match an allowed file format.'],
            ]);
        }

        return [
            'mime_type' => $normalizedMime,
            'file_size_bytes' => $actualSize,
        ];
    }

    /**
     * Move a verified object out of the temporary staging prefix into an immutable final key
     * so the original presigned upload URL can never overwrite committed media.
     */
    public function promoteStagedPrivateObject(string $stagedKey, string $folder, Booking $booking): string
    {
        $disk = Storage::disk($this->privateDisk());
        $finalKey = sprintf(
            'private/%s/%s/%s',
            $folder,
            $booking->id,
            basename($stagedKey),
        );

        if ($disk->exists($finalKey)) {
            throw ValidationException::withMessages([
                'object_key' => ['This upload was already committed. Upload a fresh file.'],
            ]);
        }

        if (! $disk->exists($stagedKey)) {
            throw new ConflictException('Staged upload is no longer available. Please upload the file again.');
        }

        if (! $disk->move($stagedKey, $finalKey)) {
            throw new RuntimeException('Failed to promote staged private upload to final storage.');
        }

        return $finalKey;
    }

    public function temporaryViewUrl(string $objectKey): string
    {
        if (! Str::startsWith($objectKey, 'private/') || Str::startsWith($objectKey, 'private/staging/')) {
            throw ValidationException::withMessages([
                'object_key' => ['Only committed private media objects may be signed.'],
            ]);
        }

        $diskName = $this->privateDisk();
        $disk = Storage::disk($diskName);
        $expiresAt = now()->addMinutes((int) config('booking.presign_ttl_minutes', 10));

        if ($this->usesLocalDisk($diskName) && ! $disk->providesTemporaryUrls()) {
            return URL::temporarySignedRoute('private-media.local.view', $expiresAt, [
                'path' => $objectKey,
            ]);
        }

        return $disk->temporaryUrl($objectKey, $expiresAt);
    }

    public function temporaryViewUrlOrNull(string $objectKey): ?string
    {
        try {
            return $this->temporaryViewUrl($objectKey);
        } catch (\Throwable $exception) {
            Log::warning('Failed to generate temporary view URL for private media.', [
                'object_key' => $objectKey,
                'exception' => $exception->getMessage(),
            ]);

            return null;
        }
    }

    public function deletePrivateObject(string $objectKey): void
    {
        if (Str::startsWith($objectKey, 'private/')) {
            Storage::disk($this->privateDisk())->delete($objectKey);
        }
    }

    private function buildStagingObjectKey(string $folder, Booking $booking, string $mimeType): string
    {
        return sprintf(
            'private/staging/%s/%s/%s.%s',
            $folder,
            $booking->id,
            (string) Str::uuid7(),
            $this->extensionForMime($mimeType),
        );
    }

    private function buildUploadPayload(string $objectKey, string $mimeType, int $fileSizeBytes): array
    {
        $diskName = $this->privateDisk();
        $disk = Storage::disk($diskName);
        $expiresAt = now()->addMinutes((int) config('booking.presign_ttl_minutes', 10));

        if ($this->usesLocalDisk($diskName) && ! $disk->providesTemporaryUploadUrls()) {
            return [
                'upload_url' => URL::temporarySignedRoute('private-media.local.upload', $expiresAt, [
                    'path' => $objectKey,
                    'max_bytes' => $fileSizeBytes,
                ]),
                'object_key' => $objectKey,
                'headers' => ['Content-Type' => $mimeType],
            ];
        }

        $signed = $disk->temporaryUploadUrl(
            $objectKey,
            $expiresAt,
            [
                'ContentType' => $mimeType,
                'ContentLength' => $fileSizeBytes,
            ]
        );

        return [
            'upload_url' => $signed['url'],
            'object_key' => $objectKey,
            'headers' => $this->sanitizeUploadHeaders($signed['headers'] ?? [], $mimeType),
        ];
    }

    /**
     * @param  array<string, mixed>  $rawHeaders
     * @return array<string, string>
     */
    private function sanitizeUploadHeaders(array $rawHeaders, string $mimeType): array
    {
        $headers = [];

        foreach ($rawHeaders as $name => $value) {
            if (in_array(strtolower((string) $name), self::BLOCKED_UPLOAD_HEADERS, true)) {
                continue;
            }

            $normalized = is_array($value) ? (string) ($value[0] ?? '') : (string) $value;
            if ($normalized !== '') {
                $headers[(string) $name] = $normalized;
            }
        }

        $headers['Content-Type'] = $headers['Content-Type'] ?? $mimeType;

        return $headers;
    }

    private function privateDisk(): string
    {
        return (string) config('booking.private_disk', config('filesystems.default', 'local'));
    }

    private function usesLocalDisk(string $diskName): bool
    {
        return config("filesystems.disks.{$diskName}.driver") === 'local';
    }

    private function extensionForMime(string $mimeType): string
    {
        return match ($mimeType) {
            'image/jpeg' => 'jpg',
            'image/png' => 'png',
            'image/webp' => 'webp',
            'application/pdf' => 'pdf',
            default => 'bin',
        };
    }
}
