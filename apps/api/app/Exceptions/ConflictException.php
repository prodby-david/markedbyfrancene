<?php

namespace App\Exceptions;

use Illuminate\Http\JsonResponse;
use RuntimeException;

class ConflictException extends RuntimeException
{
    public readonly string $fieldMessage;

    public function __construct(
        string $message,
        public readonly string $field = 'status',
        ?string $fieldMessage = null,
    ) {
        parent::__construct($message);
        $this->fieldMessage = $fieldMessage ?? $message;
    }

    public static function slotUnavailable(): self
    {
        return new self(
            'The selected time slot is no longer available.',
            'start_at',
            'The selected time slot conflicts with an existing hold or booking.',
        );
    }

    public function report(): bool
    {
        return false;
    }

    public function render(): JsonResponse
    {
        return response()->json([
            'message' => $this->getMessage(),
            'errors' => [
                $this->field => [$this->fieldMessage],
            ],
        ], 409);
    }
}
