<?php

namespace App\Http\Requests\Booking;

use App\Services\MediaPresignService;

class StoreDepositProofRequest extends AbstractStoreBookingMediaRequest
{
    protected function allowedMimeTypes(): array
    {
        return MediaPresignService::DEPOSIT_MIMES;
    }

    protected function extraRules(): array
    {
        return [
            'payment_reference' => ['nullable', 'string', 'max:120'],
            'amount_centavos' => ['nullable', 'integer', 'min:0', 'max:100000000'],
        ];
    }
}
