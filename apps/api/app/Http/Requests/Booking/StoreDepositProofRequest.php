<?php

namespace App\Http\Requests\Booking;

class StoreDepositProofRequest extends AbstractStoreBookingMediaRequest
{
    protected function extraRules(): array
    {
        return [
            'payment_reference' => ['nullable', 'string', 'max:120'],
            'amount_centavos' => ['nullable', 'integer', 'min:0', 'max:100000000'],
        ];
    }
}
