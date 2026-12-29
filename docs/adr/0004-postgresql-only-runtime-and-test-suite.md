# ADR 0004: PostgreSQL-Only Runtime and Test Suite

- **Status:** Accepted
- **Date:** 2026-12-29
- **Related ADRs:** [ADR 0001](0001-home-service-only-and-travel-buffer.md), [ADR 0002](0002-server-authoritative-deposit-and-upload-verification.md), [ADR 0003](0003-lean-v1-moscow-scope-cut.md)

## Context

`apps/api` inherited Laravel 13 starter defaults for SQLite (`DB_CONNECTION=sqlite` in `.env.example` and `config/database.php`, `:memory:` SQLite in `phpunit.xml`, and a `0`-byte `database/database.sqlite`), plus a separate `phpunit.pgsql.xml` for PostgreSQL. Application code wrapped PostgreSQL features behind `if (DB::getDriverName() === 'pgsql')` checks so SQLite tests could pass.

Testing against real PostgreSQL exposed three bugs that SQLite silently hid:

1. Undefined `Builder::skipLocked()` calls inside `pgsql`-only branches of `SendBookingRemindersCommand` and `BookingLifecycleService`.
2. Missing `'timezone' => env('DB_TIMEZONE', 'UTC')` on the `pgsql` connection, causing an `-8` hour shift on non-UTC PostgreSQL hosts.
3. Overlapping active test bookings in `BookingTravelFeeTest` that violated PostgreSQL's `bookings_no_overlapping_active_slots` GiST exclusion constraint.

## Decision

1. **Use PostgreSQL exclusively across dev, test, CI, and production:**
   - Consolidate `phpunit.pgsql.xml` into `phpunit.xml` with forced `DB_CONNECTION=pgsql`, `DB_DATABASE=marked_byfrancene_test`, and `DB_URL=""`.
   - Keep only the `pgsql` connection in `config/database.php` (defaulting to `'pgsql'` with `'timezone' => env('DB_TIMEZONE', 'UTC')`) and default `config/queue.php` batch/failed tables to `'pgsql'`.
   - Update `apps/api/.env.example` to PostgreSQL placeholders including `DB_TIMEZONE=UTC`, remove `database.sqlite` scaffolding from `composer.json`, and delete the unused local `database/database.sqlite`.
   - Guard `tests/TestCase.php` (`setUpTraits()`) so tests fail fast unless running on `pgsql` against a `*_test` database.
2. **Remove dead SQLite fallback branches from `app/`:**
   - Execute `tstzrange` overlap queries, `lock('for update skip locked')`, and `pg_advisory_xact_lock` unconditionally in application code, and classify only PostgreSQL SQLSTATE codes (`23P01`, `40P01`, `23505`, `23503`) in `DatabaseErrorClassifier`.
3. **Preserve already-applied migrations:**
   - Leave existing migration files under `apps/api/database/migrations/` untouched per backend immutability rules.

## Consequences

- `composer test`, `php artisan test`, `php vendor/bin/phpunit`, and GitHub Actions CI all run the exact same PostgreSQL test suite with no extra flags.
- Running backend tests locally requires PostgreSQL to be running with the dedicated `marked_byfrancene_test` database.
- Non-PostgreSQL driver drift is eliminated from runtime and tests.
