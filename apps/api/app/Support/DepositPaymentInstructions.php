<?php

namespace App\Support;

final class DepositPaymentInstructions
{
    /**
     * @return array{
     *     channels: list<array{label: string, account_name: ?string, account_number: string}>,
     *     qr_image_url: ?string
     * }|null
     */
    public static function resolve(): ?array
    {
        $cfg = config('booking.deposit_payment', []);
        if (! is_array($cfg)) {
            return null;
        }

        $channels = [];

        $gcashNumber = self::nullableTrim($cfg['gcash_account_number'] ?? null);
        if ($gcashNumber !== null) {
            $channels[] = [
                'label' => 'GCash',
                'account_name' => self::nullableTrim($cfg['gcash_account_name'] ?? null),
                'account_number' => $gcashNumber,
            ];
        }

        $bankNumber = self::nullableTrim($cfg['bank_account_number'] ?? null);
        if ($bankNumber !== null) {
            $channels[] = [
                'label' => self::nullableTrim($cfg['bank_name'] ?? null) ?? 'Bank transfer',
                'account_name' => self::nullableTrim($cfg['bank_account_name'] ?? null),
                'account_number' => $bankNumber,
            ];
        }

        $qrImageUrl = self::safeImageUrl($cfg['qr_image_url'] ?? null);

        if ($channels === [] && $qrImageUrl === null) {
            return null;
        }

        return [
            'channels' => $channels,
            'qr_image_url' => $qrImageUrl,
        ];
    }

    /**
     * @return array<string, string>
     */
    public static function toMailDetails(): array
    {
        $resolved = self::resolve();
        if ($resolved === null) {
            return [];
        }

        $details = [];
        foreach ($resolved['channels'] as $channel) {
            $value = $channel['account_name'] !== null
                ? "{$channel['account_name']} - {$channel['account_number']}"
                : $channel['account_number'];
            $details["Send Deposit ({$channel['label']})"] = $value;
        }

        return $details;
    }

    private static function nullableTrim(mixed $value): ?string
    {
        if (! is_string($value)) {
            return null;
        }

        $trimmed = trim($value);

        return $trimmed === '' ? null : $trimmed;
    }

    private static function safeImageUrl(mixed $value): ?string
    {
        $trimmed = self::nullableTrim($value);
        if ($trimmed === null || preg_match('/\s/', $trimmed) === 1) {
            return null;
        }

        if (
            str_starts_with($trimmed, 'https://')
            || str_starts_with($trimmed, 'http://')
            || (str_starts_with($trimmed, '/') && ! str_starts_with($trimmed, '//'))
        ) {
            return $trimmed;
        }

        return null;
    }
}
