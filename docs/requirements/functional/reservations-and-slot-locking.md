# Functional Requirements: Reservations and Slot Locking

## Scope

Covers unified 5-step checkout reservation creation, one-hold anti-hoarding guard, immutable contract snapshots, exclusive slot locks, hold expiration, and client/admin booking ledgers.

## Requirements

- **FR-RES-01 - Checkout Creation (`POST /api/bookings`):** Authenticated, email-verified clients (`role:client`, `verified`) submit `service_id`, `start_at` (with explicit offset), required `service_address`, optional `addons[]`, optional `estimated_one_way_fare_centavos` (`0..5,000,000`), and optional `client_notes`.
- **FR-RES-02 - Anti-Hoarding Hold Limit:** Before inserting, `BookingService::create()` expires any stale holds owned by that user (`expireStaleHoldsForUser`) and checks for any remaining unelapsed `pending_deposit` booking lacking `deposit_proofs`. If one exists, it aborts with HTTP `409 Conflict` (`errors.active_hold`). Clients in an admin-requested 24-hour re-upload state (`deposit_proofs` present) may create other bookings.
- **FR-RES-03 - Immutable Snapshots & 15-Minute Checkout Lock:** `BookingService::create()` calculates server totals/deposit (`PricingService`), validates working window/step/horizon/overlaps, acquires `acquireCalendarWriteLock()`, and inserts the booking in `pending_deposit` with `hold_expires_at = now() + 15 minutes` (`checkout_hold_minutes = 15`), plus immutable `booking_addons` lines.
- **FR-RES-04 - Concurrency & GiST Exclusion:** Overlapping active bookings (`pending_deposit`, `pending_verification`, `confirmed`) on `[occupied_start_at, occupied_end_at)` fail deterministically with HTTP `409 Conflict`.
- **FR-RES-05 - Automatic & Lazy Hold Expiration:** Both `bookings:expire-holds` (every minute) and lazy expiration during booking creation/slot listing move elapsed `pending_deposit` rows to `expired`, notify clients after commit, and release the slot immediately.
- **FR-RES-06 - Client & Admin Booking Ledgers:** Clients list/inspect their own bookings on `/bookings` & `/bookings/:id`; Artist (Admin) searches (`ESCAPE '!'` safe wildcard matching across client name, email, ref code, service name) and filters all bookings on `/admin/bookings` with server `meta.status_counts` and updates `completed` / `no_show` outcomes.
