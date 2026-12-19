<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BookingAddonResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'service_addon_id' => $this->service_addon_id,
            'name_snapshot' => $this->name_snapshot,
            'quantity' => $this->quantity,
            'unit_price_centavos' => $this->unit_price_centavos,
            'extra_minutes_per_unit' => $this->extra_minutes_per_unit,
            'line_total_centavos' => $this->line_total_centavos,
        ];
    }
}
