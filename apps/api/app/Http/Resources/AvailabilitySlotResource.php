<?php

namespace App\Http\Resources;

use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AvailabilitySlotResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        /** @var CarbonImmutable $startAtManila */
        $startAtManila = $this->resource['start_at_manila'];
        /** @var CarbonImmutable $startAtUtc */
        $startAtUtc = $this->resource['start_at_utc'];
        /** @var CarbonImmutable $endAtManila */
        $endAtManila = $this->resource['end_at_manila'];
        /** @var CarbonImmutable $endAtUtc */
        $endAtUtc = $this->resource['end_at_utc'];

        return [
            'start_time' => $startAtManila->format('H:i'),
            'start_at_manila' => $startAtManila->toIso8601String(),
            'start_at_utc' => $startAtUtc->toIso8601String(),
            'end_at_manila' => $endAtManila->toIso8601String(),
            'end_at_utc' => $endAtUtc->toIso8601String(),
        ];
    }
}
