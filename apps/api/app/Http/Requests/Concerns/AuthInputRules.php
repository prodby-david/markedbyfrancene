<?php

namespace App\Http\Requests\Concerns;

use Illuminate\Validation\Rules\Password;

trait AuthInputRules
{
    protected function normalizeEmailInput(): void
    {
        if ($this->has('email') && is_string($this->input('email'))) {
            $this->merge([
                'email' => mb_strtolower(trim($this->input('email'))),
            ]);
        }
    }

    /**
     * @return list<string>
     */
    protected function nameRules(): array
    {
        return ['required', 'string', 'min:2', 'max:120'];
    }

    /**
     * @return list<string>
     */
    protected function phPhoneRules(): array
    {
        return ['required', 'string', 'max:30', 'regex:/^(\+63|0)9\d{9}$/'];
    }

    /**
     * @return list<mixed>
     */
    protected function newPasswordRules(): array
    {
        return ['required', 'string', 'max:72', 'confirmed', Password::min(8)->letters()->numbers()];
    }
}
