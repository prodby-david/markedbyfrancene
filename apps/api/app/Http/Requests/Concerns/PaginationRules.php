<?php

namespace App\Http\Requests\Concerns;

trait PaginationRules
{
    /**
     * @return array<string, list<string>>
     */
    protected function paginationRules(): array
    {
        return [
            'page' => ['sometimes', 'integer', 'min:1', 'max:10000'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ];
    }

    public function resolvedPerPage(int $default = 25): int
    {
        $raw = $this->validated('per_page');

        return $raw !== null ? (int) $raw : $default;
    }
}
