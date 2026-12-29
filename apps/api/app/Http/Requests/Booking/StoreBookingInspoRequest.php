<?php

namespace App\Http\Requests\Booking;

class StoreBookingInspoRequest extends AbstractStoreBookingMediaRequest
{
    protected function extraRules(): array
    {
        return [
            'caption' => ['nullable', 'string', 'max:255'],
        ];
    }
}
