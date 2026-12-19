# Backend Architecture (`apps/api`)

## Technology Stack

- **Framework & Runtime:** Laravel 13 (`^13.0`), PHP `^8.3`, Laravel Sanctum 4 (`^4.0`).
- **Bootstrap & Routing:** Configuration lives in `bootstrap/app.php` (trusted proxy headers excluding `X-Forwarded-Host`, stateful API middleware, `role` alias, CSRF exception strictly for `storage/private-upload/*`, and JSON exception rendering on `api/*`), `routes/api.php` (`/api/*` JSON endpoints), `routes/web.php` (liveness `/` + HMAC-signed `local` private upload/view routes), and `routes/console.php` (scheduler).
- **Database & Queue:** PostgreSQL (`pgsql` PDO driver in dev/prod; `:memory:` SQLite supported in default PHPUnit suites). Queues and sessions use database or Redis drivers as configured by environment.

## Application Structure

```text
apps/api/app/
├── Console/Commands/       # PruneOrphanPrivateMediaCommand, SendBookingRemindersCommand
├── Enums/                  # BookingStatus, DepositProofStatus, ServiceCategory, UserRole
├── Exceptions/             # ConflictException (HTTP 409 + structured field errors)
├── Http/
│   ├── Controllers/        # Controller, LocalPrivateMediaController, Api/* & Api/Admin/*
│   ├── Middleware/         # EnsureUserHasRole
│   ├── Requests/           # Admin/, Auth/, Availability/, Booking/, Profile/, Concerns/
│   └── Resources/          # API Resources (*Resource.php)
├── Mail/                   # BookingLifecycleMail
├── Models/                 # Eloquent models with #[Fillable], #[Hidden], and casts()
├── Policies/               # BookingPolicy
├── Providers/              # AppServiceProvider (bearer token rejection, limiters, URLs)
├── Services/
│   ├── Availability/       # AvailabilityScheduleService, AvailabilityWindowCalculator,
│   │                       # MonthlyScheduleService, ScheduleConflictService, SlotAvailabilityService
│   ├── Booking/            # BookingInspoService, BookingLifecycleService, BookingNotificationService,
│   │                       # BookingService, BookingTransactionGuard
│   ├── Catalog/            # ServiceCatalogService
│   ├── DepositVerificationService.php
│   ├── MediaPresignService.php
│   ├── PricingService.php
│   └── SortOrderService.php
└── Support/                # DatabaseErrorClassifier
```

## Layer Responsibilities

- **Thin Controllers:** Parse validated `FormRequest` payloads, authorize via `BookingPolicy` or `role` middleware, invoke one Service method, and return explicit Resources or status codes (`200`, `201`, `204`).
- **FormRequests & Shared Traits:** `NormalizesTimeFields`, `PaginationRules`, and `AuthInputRules` keep structural rules DRY and enforce explicit formats (`!Y-m-d`, `!Y-m-d H:i`, UUID bounds, PH phone regex).
- **Domain Services & Transaction Guards:** `BookingTransactionGuard` serializes booking slot creation (`acquireCalendarWriteLock()`), handles deadlock retries, enforces row locks (`withLockedBooking`), verifies hold deadlines (`assertNotExpiredHold`), and validates cancellation cutoffs (`ensureOutsideClientCutoff`). `BookingService` enforces max 1 unpaid initial checkout hold per client and server-authoritative centavo pricing.
- **Database Error Translation:** `DatabaseErrorClassifier` maps PostgreSQL `23P01` exclusion constraints and unique violations to domain HTTP `409 Conflict` errors cleanly without brittle string matching.
- **Scheduler & Queues:** `routes/console.php` schedules `bookings:expire-holds` every minute (`withoutOverlapping(5)`), `bookings:send-24h-reminders` every 15 minutes (`withoutOverlapping(15)`), and `media:prune-orphans` daily (`withoutOverlapping(60)`).
