<?php

namespace App\Http\Requests\Booking;

use Illuminate\Foundation\Http\FormRequest;

abstract class AbstractStoreBookingMediaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return array_merge([
            'object_key' => ['required', 'string', 'max:500'],
        ], $this->extraRules());
    }

    /**
     * @return array<string, mixed>
     */
    protected function extraRules(): array
    {
        return [];
    }
}
