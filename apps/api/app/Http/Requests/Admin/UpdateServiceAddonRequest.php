<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class UpdateServiceAddonRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'service_id' => ['sometimes', 'nullable', 'uuid', 'exists:services,id'],
            'name' => ['sometimes', 'string', 'max:120'],
            'description' => ['sometimes', 'nullable', 'string', 'max:255'],
            'price_centavos' => ['sometimes', 'integer', 'min:0', 'max:100000000'],
            'extra_minutes' => ['sometimes', 'integer', 'min:0', 'max:480'],
            'max_quantity' => ['sometimes', 'integer', 'min:1', 'max:50'],
            'is_active' => ['sometimes', 'boolean'],
            'toggle_active' => ['sometimes', 'boolean'],
        ];
    }
}
