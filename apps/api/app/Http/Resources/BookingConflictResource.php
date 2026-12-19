<?php

namespace App\Http\Resources;

use App\Enums\BookingStatus;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BookingConflictResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'reference_code' => $this->reference_code,
            'client_name' => $this->user?->name ?? '',
            'service_name_snapshot' => $this->service_name_snapshot,
            'start_at' => $this->start_at?->toISOString(),
            'status' => $this->status instanceof BookingStatus ? $this->status->value : $this->status,
        ];
    }
}
