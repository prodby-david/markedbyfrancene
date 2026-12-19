<?php

namespace App\Http\Requests\Booking;

use Illuminate\Foundation\Http\FormRequest;

class StoreBookingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'service_id' => ['required', 'uuid', 'exists:services,id'],
            'service_address' => ['required', 'string', 'min:8', 'max:1000'],
            'start_at' => ['required', 'string', 'date', 'regex:/(Z|[+-]\d{2}:\d{2})$/'],
            'client_notes' => ['nullable', 'string', 'max:2000'],
            'estimated_one_way_fare_centavos' => ['nullable', 'integer', 'min:0', 'max:5000000'],
            'addons' => ['sometimes', 'array', 'max:50'],
            'addons.*.service_addon_id' => ['required', 'uuid', 'distinct', 'exists:service_addons,id'],
            'addons.*.quantity' => ['required', 'integer', 'min:1', 'max:50'],
        ];
    }
}
