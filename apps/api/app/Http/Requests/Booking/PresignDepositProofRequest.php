<?php

namespace App\Http\Requests\Booking;

use App\Services\MediaPresignService;

class PresignDepositProofRequest extends AbstractPresignUploadRequest
{
    protected function allowedMimeTypes(): array
    {
        return MediaPresignService::DEPOSIT_MIMES;
    }
}
