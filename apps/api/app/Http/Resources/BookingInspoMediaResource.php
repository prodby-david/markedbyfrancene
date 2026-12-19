<?php

namespace App\Http\Resources;

use App\Services\MediaPresignService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BookingInspoMediaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $includePreview = ! $request->routeIs(
            'bookings.index',
            'admin.bookings.index',
        );

        return [
            'id' => $this->id,
            'booking_id' => $this->booking_id,
            'object_key' => $this->object_key,
            'preview_url' => $includePreview
                ? app(MediaPresignService::class)->temporaryViewUrlOrNull($this->object_key)
                : null,
            'caption' => $this->caption,
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
