<?php

namespace App\Http\Requests\Booking;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

abstract class AbstractPresignUploadRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'file_name' => ['required', 'string', 'max:255'],
            'mime_type' => ['required', 'string', Rule::in($this->allowedMimeTypes())],
            'file_size_bytes' => ['required', 'integer', 'min:1', 'max:'.config('booking.max_upload_bytes', 5242880)],
        ];
    }

    /**
     * @return list<string>
     */
    abstract protected function allowedMimeTypes(): array;
}
