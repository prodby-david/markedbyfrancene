<?php

namespace App\Http\Requests\Booking;

use App\Services\MediaPresignService;

class PresignInspoMediaRequest extends AbstractPresignUploadRequest
{
    protected function allowedMimeTypes(): array
    {
        return MediaPresignService::IMAGE_MIMES;
    }
}
