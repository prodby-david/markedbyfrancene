<?php

namespace App\Http\Requests\Booking;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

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
            'mime_type' => ['required', 'string', Rule::in($this->allowedMimeTypes())],
            'file_size_bytes' => ['required', 'integer', 'min:1', 'max:'.config('booking.max_upload_bytes', 5242880)],
        ], $this->extraRules());
    }

    /**
     * @return list<string>
     */
    abstract protected function allowedMimeTypes(): array;

    /**
     * @return array<string, mixed>
     */
    protected function extraRules(): array
    {
        return [];
    }
}
