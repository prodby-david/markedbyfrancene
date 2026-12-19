<?php

namespace App\Enums;

enum BookingStatus: string
{
    case PendingDeposit = 'pending_deposit';
    case PendingVerification = 'pending_verification';
    case Confirmed = 'confirmed';
    case Completed = 'completed';
    case CancelledByClient = 'cancelled_by_client';
    case DeclinedByAdmin = 'declined_by_admin';
    case Expired = 'expired';
    case NoShow = 'no_show';

    public static function activeValues(): array
    {
        return [
            self::PendingDeposit->value,
            self::PendingVerification->value,
            self::Confirmed->value,
        ];
    }

    public function holdsSlot(): bool
    {
        return in_array($this, [
            self::PendingDeposit,
            self::PendingVerification,
            self::Confirmed,
        ], true);
    }

    public function isTerminal(): bool
    {
        return ! $this->holdsSlot();
    }
}
