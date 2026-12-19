<?php

namespace App\Http\Resources;

use App\Enums\DepositProofStatus;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DepositProofResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'booking_id' => $this->booking_id,
            'object_key' => $this->object_key,
            'preview_url' => null,
            'mime_type' => $this->mime_type,
            'file_size_bytes' => $this->file_size_bytes,
            'payment_reference' => $this->payment_reference,
            'amount_centavos' => $this->amount_centavos,
            'status' => $this->status instanceof DepositProofStatus ? $this->status->value : $this->status,
            'rejection_reason' => $this->rejection_reason,
            'reviewed_at' => $this->reviewed_at?->toISOString(),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
