<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\Concerns\NormalizesTimeFields;
use Illuminate\Foundation\Http\FormRequest;

class AdminRescheduleBookingRequest extends FormRequest
{
    use NormalizesTimeFields;

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->normalizeTimeFields(['start_time']);
    }

    public function rules(): array
    {
        return [
            'start_at' => ['required_without_all:date,start_time', 'string', 'date', 'regex:/(Z|[+-]\d{2}:\d{2})$/'],
            'date' => ['required_without:start_at', 'date_format:Y-m-d'],
            'start_time' => ['required_without:start_at', 'date_format:H:i'],
        ];
    }
}
