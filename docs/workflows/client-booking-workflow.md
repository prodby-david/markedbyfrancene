# Workflow: Client Booking Checkout (Unified 5-Step Flow)

## Trigger

An authenticated, email-verified client opens `/book` in `apps/web` to lock and pay for a makeup appointment.

## Sequence Diagram

```mermaid
sequenceDiagram
    participant Client as Client (apps/web /book)
    participant API as apps/api (Laravel)
    participant DB as PostgreSQL
    participant Store as Private Storage
    participant Queue as Queue Worker

    Client->>API: GET /api/services & GET /api/availability/calendar + /slots
    API-->>Client: Active services, centavo rates, & open Manila slots

    Note over Client,API: Step 4 -> Lock Slot (15-min Checkout Hold)
    Client->>API: POST /api/bookings (service, addons, service_address, one-way fare estimate, start_at, notes)
    API->>DB: BEGIN TRANSACTION + acquireCalendarWriteLock()
    API->>DB: Expire user's stale holds; enforce max 1 unpaid initial hold (409 active_hold)
    API->>DB: Re-validate working hours, step, cutoff, pricing & buffers
    API->>DB: INSERT bookings (status=pending_deposit, hold_expires_at=+15m)
    alt Slot taken or active checkout hold exists
        DB-->>API: Rollback / Exclusion violation
        API-->>Client: 409 Conflict (slot overlap or errors.active_hold)
    else Slot locked cleanly
        DB-->>API: COMMIT
        API->>Queue: Dispatch Booking Hold Created email
        API-->>Client: 201 Created (Booking + 15-min countdown)
    end

    Note over Client,Store: Step 5 -> Inline 50% Deposit Receipt + Optional Inspo
    Client->>API: POST /api/bookings/{id}/deposit-proof/presign
    API-->>Client: Staging upload_url + private/staging/deposits/... key
    Client->>Store: PUT binary receipt
    Client->>API: POST /api/bookings/{id}/deposit-proof
    API->>Store: Verify magic bytes & promote to private/deposits/...
    API->>DB: Set status=pending_verification, hold_expires_at=null
    API->>Queue: Notify Admin (?inspect= link) & Client
    API-->>Client: 201 Created -> Navigate to /bookings/{id}
```

## Operational Steps

1. **Step 1 — Service:** Select makeup package (or pre-filled from `?service=slug` or slot deep-link).
2. **Step 2 — Venue, Add-ons & Fare Estimate:** Enter required `service_address`, choose add-on quantities, and optionally provide a one-way ride-hailing fare estimate (`estimated_one_way_fare_centavos`, doubled to round-trip estimate server-side).
3. **Step 3 — Date & Slot:** Pick an open Manila calendar date and start time (`?date=` / `?slot=` pre-selectable).
4. **Step 4 — Review & Lock:** Inspect itemized centavo breakdown and click **Proceed to Payment (15-min lock)**. `BookingService::create()` locks the slot for 15 minutes (`checkout_hold_minutes = 15`).
5. **Step 5 — Inline Payment (Auto-Resumed Across Refreshes):** Submit the 50% downpayment proof (plus payment reference and up to `5` optional inspo images) before the 15-minute timer expires. Refreshing `/book` while an initial unpaid checkout hold is active automatically resumes Step 5 until paid, cancelled, or expired.
