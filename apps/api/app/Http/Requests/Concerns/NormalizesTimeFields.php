<?php

namespace App\Http\Requests\Concerns;

trait NormalizesTimeFields
{
    /**
     * Normalize top-level HH:MM:SS time fields to HH:MM before validation.
     *
     * @param  list<string>  $fields
     */
    protected function normalizeTimeFields(array $fields): void
    {
        $merged = [];

        foreach ($fields as $field) {
            $normalized = $this->normalizeTimeValue($this->input($field));

            if ($normalized !== null) {
                $merged[$field] = $normalized;
            }
        }

        if ($merged !== []) {
            $this->merge($merged);
        }
    }

    /**
     * Normalize HH:MM:SS time fields inside a list of array items before validation.
     *
     * @param  list<string>  $fields
     */
    protected function normalizeNestedTimeFields(string $arrayKey, array $fields): void
    {
        $items = $this->input($arrayKey);

        if (! is_array($items)) {
            return;
        }

        $normalized = array_map(function ($item) use ($fields) {
            if (! is_array($item)) {
                return $item;
            }

            foreach ($fields as $field) {
                if (array_key_exists($field, $item)) {
                    $value = $this->normalizeTimeValue($item[$field]);

                    if ($value !== null) {
                        $item[$field] = $value;
                    }
                }
            }

            return $item;
        }, $items);

        $this->merge([$arrayKey => $normalized]);
    }

    private function normalizeTimeValue(mixed $value): ?string
    {
        if (! is_string($value)) {
            return null;
        }

        $trimmed = trim($value);

        if (preg_match('/^\d{2}:\d{2}:\d{2}$/', $trimmed) === 1) {
            return substr($trimmed, 0, 5);
        }

        return null;
    }
}
