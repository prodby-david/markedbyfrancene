<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\Concerns\NormalizesTimeFields;
use Illuminate\Foundation\Http\FormRequest;

class StoreAvailabilityOverrideRequest extends FormRequest
{
    use NormalizesTimeFields;

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->normalizeTimeFields(['start_time', 'end_time']);
    }

    public function rules(): array
    {
        return [
            'date' => ['required', 'date_format:Y-m-d'],
            'is_closed' => ['required', 'boolean'],
            'start_time' => ['nullable', 'required_if:is_closed,false', 'date_format:H:i'],
            'end_time' => ['nullable', 'required_if:is_closed,false', 'date_format:H:i', 'after:start_time'],
            'reason' => ['nullable', 'string', 'max:255'],
        ];
    }
}
