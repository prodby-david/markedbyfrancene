<?php

namespace App\Http\Resources;

use App\Enums\ServiceCategory;
use App\Services\PricingService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ServiceResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'category' => $this->category instanceof ServiceCategory ? $this->category->value : $this->category,
            'description' => $this->description,
            'duration_minutes' => $this->duration_minutes,
            'base_price_centavos' => $this->base_price_centavos,
            'deposit_centavos' => PricingService::calculateDepositCentavos((int) $this->base_price_centavos),
            'is_active' => $this->is_active,
            'sort_order' => $this->sort_order,
            'addons' => ServiceAddonResource::collection($this->whenLoaded('addons', fn () => $this->addons, [])),
        ];
    }
}
