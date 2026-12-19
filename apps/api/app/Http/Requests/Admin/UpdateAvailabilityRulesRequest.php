<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\Concerns\NormalizesTimeFields;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class UpdateAvailabilityRulesRequest extends FormRequest
{
    use NormalizesTimeFields;

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->normalizeNestedTimeFields('rules', ['start_time', 'end_time']);
    }

    public function rules(): array
    {
        return [
            'rules' => ['required', 'array', 'min:1', 'max:14'],
            'rules.*.day_of_week' => ['required', 'integer', 'between:0,6'],
            'rules.*.start_time' => ['required', 'date_format:H:i'],
            'rules.*.end_time' => ['required', 'date_format:H:i', 'after:rules.*.start_time'],
            'rules.*.is_active' => ['required', 'boolean'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator): void {
                $rules = $this->input('rules');
                if (! is_array($rules)) {
                    return;
                }

                $activeByDay = [];

                foreach ($rules as $index => $rule) {
                    if (! is_array($rule) || empty($rule['is_active'])) {
                        continue;
                    }

                    $day = $rule['day_of_week'] ?? null;
                    $start = $rule['start_time'] ?? null;
                    $end = $rule['end_time'] ?? null;

                    if (! is_numeric($day) || ! is_string($start) || ! is_string($end) || $start >= $end) {
                        continue;
                    }

                    $dayKey = (int) $day;
                    foreach ($activeByDay[$dayKey] ?? [] as $existing) {
                        if ($start < $existing['end'] && $end > $existing['start']) {
                            $validator->errors()->add(
                                "rules.{$index}.start_time",
                                'Active availability rules on the same day cannot overlap.',
                            );
                            break;
                        }
                    }

                    $activeByDay[$dayKey][] = ['start' => $start, 'end' => $end];
                }
            },
        ];
    }
}
