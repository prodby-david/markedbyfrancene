<?php

namespace App\Http\Requests\Profile;

use App\Http\Requests\Concerns\AuthInputRules;
use Illuminate\Foundation\Http\FormRequest;

class UpdateProfileRequest extends FormRequest
{
    use AuthInputRules;

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => $this->nameRules(),
            'phone' => $this->phPhoneRules(),
        ];
    }
}
