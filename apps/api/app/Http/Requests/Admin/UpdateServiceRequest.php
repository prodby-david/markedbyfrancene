<?php

namespace App\Http\Requests\Admin;

use App\Enums\ServiceCategory;
use App\Models\Service;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class UpdateServiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('slug') && $this->input('slug') !== null) {
            $slug = Str::slug((string) $this->input('slug'));
            $this->merge(['slug' => $slug]);
        }
    }

    public function rules(): array
    {
        $service = $this->route('service');
        $ignoreId = $service instanceof Service ? $service->id : $service;

        return [
            'name' => ['sometimes', 'string', 'max:120'],
            'slug' => ['sometimes', 'string', 'min:1', 'max:140', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/', Rule::unique('services', 'slug')->ignore($ignoreId)],
            'category' => ['sometimes', Rule::enum(ServiceCategory::class)],
            'description' => ['sometimes', 'string', 'max:2000'],
            'duration_minutes' => ['sometimes', 'integer', 'min:1', 'max:720'],
            'base_price_centavos' => ['sometimes', 'integer', 'min:0', 'max:100000000'],
            'is_active' => ['sometimes', 'boolean'],
            'sort_order' => ['sometimes', 'integer', 'min:0', 'max:100000'],
            'move' => ['sometimes', Rule::in(['up', 'down'])],
        ];
    }
}
