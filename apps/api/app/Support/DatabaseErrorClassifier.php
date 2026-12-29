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
        if (self::sqlState($exception) !== '23505') {
            return false;
        }

        if ($columnHint === null || $columnHint === '') {
            return true;
        }

        return str_contains(strtolower($exception->getMessage()), strtolower($columnHint));
    }

    public static function isForeignKeyViolation(QueryException $exception): bool
    {
        return self::sqlState($exception) === '23503';
    }

    private static function sqlState(QueryException $exception): string
    {
        return (string) ($exception->errorInfo[0] ?? $exception->getCode());
    }
}
