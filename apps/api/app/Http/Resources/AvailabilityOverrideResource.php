<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AvailabilityOverrideResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'date' => $this->date->format('Y-m-d'),
            'is_closed' => $this->is_closed,
            'start_time' => $this->start_time !== null ? substr((string) $this->start_time, 0, 5) : null,
            'end_time' => $this->end_time !== null ? substr((string) $this->end_time, 0, 5) : null,
            'reason' => $this->reason,
        ];
    }
}
