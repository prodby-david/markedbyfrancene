<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AvailabilityCalendarResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'month' => $this->resource['month'],
            'timezone' => $this->resource['timezone'],
            'days' => array_map(
                fn (array $day): array => [
                    'date' => $day['date'],
                    'status' => $day['status'],
                    'open_slots_count' => $day['open_slots_count'],
                ],
                $this->resource['days'],
            ),
        ];
    }
}
