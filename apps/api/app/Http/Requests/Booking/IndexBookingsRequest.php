<?php

namespace App\Http\Requests\Booking;

use App\Enums\BookingStatus;
use App\Http\Requests\Concerns\PaginationRules;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class IndexBookingsRequest extends FormRequest
{
    use PaginationRules;

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return array_merge($this->paginationRules(), [
            'status' => ['sometimes', 'nullable', Rule::in([
                ...array_map(static fn (BookingStatus $s): string => $s->value, BookingStatus::cases()),
                'action',
                'upcoming',
                'past',
            ])],
        ]);
    }
}
