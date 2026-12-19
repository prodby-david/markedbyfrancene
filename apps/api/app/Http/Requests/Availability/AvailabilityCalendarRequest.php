<?php

namespace App\Http\Requests\Availability;

use Illuminate\Foundation\Http\FormRequest;

class AvailabilityCalendarRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'month' => ['required', 'date_format:Y-m'],
            'service_id' => ['required', 'uuid', 'exists:services,id'],
            'addon_ids' => ['sometimes', 'array', 'max:50'],
            'addon_ids.*' => ['uuid', 'exists:service_addons,id'],
        ];
    }
}
