<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ServiceAddonResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'service_id' => $this->service_id,
            'name' => $this->name,
            'description' => $this->description,
            'price_centavos' => $this->price_centavos,
            'extra_minutes' => $this->extra_minutes,
            'max_quantity' => $this->max_quantity,
            'is_active' => $this->is_active,
        ];
    }
}
