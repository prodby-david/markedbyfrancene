<?php

namespace App\Http\Requests\Admin;

use App\Enums\BookingStatus;
use App\Http\Requests\Concerns\PaginationRules;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AdminIndexBookingsRequest extends FormRequest
{
    use PaginationRules;

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return array_merge($this->paginationRules(), [
            'status' => ['sometimes', 'nullable', Rule::enum(BookingStatus::class)],
            'search' => ['sometimes', 'nullable', 'string', 'max:120'],
        ]);
    }
}
