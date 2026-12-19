<?php

namespace App\Http\Controllers;

use Illuminate\Contracts\Filesystem\Filesystem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;

class LocalPrivateMediaController extends Controller
{
    public function upload(Request $request, string $path): JsonResponse
    {
        $normalizedPath = $this->normalizeRelativePath($path);

        if ($normalizedPath === null || ! Str::startsWith($normalizedPath, 'private/staging/')) {
            abort(403, 'Invalid upload destination.');
        }

        $disk = $this->privateDisk();

        if ($disk->exists($normalizedPath)) {
            return response()->json([
                'message' => 'Upload key has already been used.',
            ], 409);
        }

        $configuredLimit = max(1, (int) config('booking.max_upload_bytes', 5242880));
        $signedLimit = max(1, (int) $request->query('max_bytes', $configuredLimit));
        $maxBytes = min($configuredLimit, $signedLimit);

        $contentLength = $request->header('Content-Length');
        if ($contentLength !== null && ctype_digit((string) $contentLength) && (int) $contentLength > $maxBytes) {
            return response()->json([
                'message' => 'Uploaded file exceeds the allowed size limit.',
            ], 413);
        }

        $source = $request->getContent(asResource: true);
        if (! is_resource($source)) {
            return response()->json([
                'message' => 'Empty upload payload.',
            ], 422);
        }

        $buffer = fopen('php://temp', 'w+b');
        if ($buffer === false) {
            abort(500, 'Unable to allocate temporary upload buffer.');
        }

        try {
            $totalBytes = 0;

            while (! feof($source)) {
                $chunk = fread($source, 8192);
                if ($chunk === false) {
                    abort(422, 'Unable to read upload stream.');
                }
                if ($chunk === '') {
                    continue;
                }

                $totalBytes += strlen($chunk);
                if ($totalBytes > $maxBytes) {
                    return response()->json([
                        'message' => 'Uploaded file exceeds the allowed size limit.',
                    ], 413);
                }

                fwrite($buffer, $chunk);
            }

            if ($totalBytes < 1) {
                return response()->json([
                    'message' => 'Uploaded file cannot be empty.',
                ], 422);
            }

            rewind($buffer);

            if (! $disk->writeStream($normalizedPath, $buffer)) {
                abort(500, 'Failed to store uploaded file.');
            }
        } finally {
            fclose($buffer);
        }

        return response()->json(['status' => 'uploaded'], 200);
    }

    public function show(string $path): StreamedResponse
    {
        $normalizedPath = $this->normalizeRelativePath($path);

        if (
            $normalizedPath === null
            || ! Str::startsWith($normalizedPath, 'private/')
            || Str::startsWith($normalizedPath, 'private/staging/')
        ) {
            abort(403, 'Invalid media object path.');
        }

        $disk = $this->privateDisk();

        abort_unless($disk->exists($normalizedPath), 404);

        return $disk->response($normalizedPath, null, [
            'Cache-Control' => 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    private function privateDisk(): Filesystem
    {
        $diskName = (string) config('booking.private_disk', config('filesystems.default', 'local'));

        return Storage::disk($diskName);
    }

    private function normalizeRelativePath(string $path): ?string
    {
        $trimmed = ltrim($path, '/');

        if (
            $trimmed === ''
            || str_contains($trimmed, '\\')
            || str_contains($trimmed, "\0")
            || str_contains($trimmed, '//')
            || preg_match('/[\x00-\x1F\x7F]/', $trimmed) === 1
        ) {
            return null;
        }

        $segments = explode('/', $trimmed);
        foreach ($segments as $segment) {
            if ($segment === '' || $segment === '.' || $segment === '..') {
                return null;
            }
        }

        return $trimmed;
    }
}
