<?php

namespace App\Http\Requests\Booking;

use App\Services\MediaPresignService;

class StoreBookingInspoRequest extends AbstractStoreBookingMediaRequest
{
    protected function allowedMimeTypes(): array
    {
        return MediaPresignService::IMAGE_MIMES;
    }

    protected function extraRules(): array
    {
        return [
            'caption' => ['nullable', 'string', 'max:255'],
        ];
    }
}
