<?php

namespace App\Http\Resources;

use App\Enums\BookingStatus;
use App\Support\DepositPaymentInstructions;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BookingResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $statusValue = $this->status instanceof BookingStatus ? $this->status->value : $this->status;

        return [
            'id' => $this->id,
            'reference_code' => $this->reference_code,
            'service_id' => $this->service_id,
            'service_name_snapshot' => $this->service_name_snapshot,
            'service_address' => $this->service_address,
            'client_notes' => $this->client_notes,
            'start_at' => $this->start_at?->toISOString(),
            'end_at' => $this->end_at?->toISOString(),
            'total_duration_minutes' => $this->total_duration_minutes,
            'base_price_centavos' => $this->base_price_centavos,
            'addons_total_centavos' => $this->addons_total_centavos,
            'estimated_one_way_fare_centavos' => $this->estimated_one_way_fare_centavos,
            'travel_fee_centavos' => $this->travel_fee_centavos,
            'travel_fee_confirmed_at' => $this->travel_fee_confirmed_at?->toISOString(),
            'total_centavos' => $this->total_centavos,
            'deposit_required_centavos' => $this->deposit_required_centavos,
            'status' => $statusValue,
            'hold_expires_at' => $this->hold_expires_at?->toISOString(),
            'cancellation_reason' => $this->cancellation_reason,
            'deposit_payment' => $this->when(
                $statusValue === BookingStatus::PendingDeposit->value,
                static fn (): ?array => DepositPaymentInstructions::resolve(),
            ),
            'addons' => BookingAddonResource::collection($this->whenLoaded('addons', fn () => $this->addons, [])),
            'deposit_proofs' => DepositProofResource::collection($this->whenLoaded('depositProofs', fn () => $this->depositProofs, [])),
            'inspo_media' => BookingInspoMediaResource::collection($this->whenLoaded('inspoMedia', fn () => $this->inspoMedia, [])),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
