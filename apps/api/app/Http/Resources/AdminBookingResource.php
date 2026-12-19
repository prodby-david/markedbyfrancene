<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class AdminBookingResource extends BookingResource
{
    public function toArray(Request $request): array
    {
        return array_merge(parent::toArray($request), [
            'client_name' => $this->whenLoaded('user', fn () => $this->user?->name ?? ''),
            'client_email' => $this->whenLoaded('user', fn () => $this->user?->email ?? ''),
            'client_phone' => $this->whenLoaded('user', fn () => $this->user?->phone ?? ''),
            'occupied_start_at' => $this->occupied_start_at?->toISOString(),
            'occupied_end_at' => $this->occupied_end_at?->toISOString(),
        ]);
    }
}
