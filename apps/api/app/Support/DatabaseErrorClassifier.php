<?php

namespace App\Support;

use Illuminate\Database\QueryException;

final class DatabaseErrorClassifier
{
    public static function isExclusionConflict(QueryException $exception): bool
    {
        return self::sqlState($exception) === '23P01';
    }

    public static function isDeadlock(QueryException $exception): bool
    {
        return self::sqlState($exception) === '40P01';
    }

    public static function isUniqueViolation(QueryException $exception, ?string $columnHint = null): bool
    {
        $state = self::sqlState($exception);
        $message = strtolower($exception->getMessage());

        $isUnique = $state === '23505'
            || ($state === '23000' && str_contains($message, 'unique'));

        if (! $isUnique) {
            return false;
        }

        if ($columnHint === null || $columnHint === '') {
            return true;
        }

        return str_contains($message, strtolower($columnHint));
    }

    public static function isForeignKeyViolation(QueryException $exception): bool
    {
        $state = self::sqlState($exception);

        return $state === '23503'
            || ($state === '23000' && str_contains(strtolower($exception->getMessage()), 'foreign key'));
    }

    private static function sqlState(QueryException $exception): string
    {
        return (string) ($exception->errorInfo[0] ?? $exception->getCode());
    }
}
