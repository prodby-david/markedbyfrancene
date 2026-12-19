<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PresignedUploadResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'upload_url' => $this->resource['upload_url'],
            'object_key' => $this->resource['object_key'],
            'headers' => $this->resource['headers'] ?? [],
        ];
    }
}
