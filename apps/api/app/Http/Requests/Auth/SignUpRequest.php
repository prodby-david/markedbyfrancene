<?php

namespace App\Http\Requests\Auth;

use App\Http\Requests\Concerns\AuthInputRules;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class SignUpRequest extends FormRequest
{
    use AuthInputRules;

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->normalizeEmailInput();
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => $this->nameRules(),
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'phone' => $this->phPhoneRules(),
            'password' => $this->newPasswordRules(),
        ];
    }
}
